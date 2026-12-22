from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any, Iterator

from .security import hash_password


ROOT = Path(__file__).resolve().parents[1]
DATABASE_URL = os.environ.get("DATABASE_URL")
DB_PATH = Path(os.environ.get("DB_PATH", ROOT / "data" / "app.db"))
LESSONS_PATH = ROOT / "content" / "lessons.json"
PROJECTS_PATH = ROOT / "content" / "projects.json"
MISCONCEPTION_QUESTIONS_PATH = ROOT / "content" / "misconception_questions.json"
PRODUCTION_PASSWORD_KEYS = (
    "ADMIN_PASSWORD",
    "STUDENT1_PASSWORD",
    "STUDENT2_PASSWORD",
)
BLOCKED_PRODUCTION_PASSWORDS = {"admin123", "student123"}


def utcnow() -> str:
    return datetime.now(UTC).isoformat()


class Database:
    def __init__(self, connection: Any, backend: str) -> None:
        self.connection = connection
        self.backend = backend

    def execute(self, query: str, params: tuple[Any, ...] = ()) -> Any:
        if self.backend == "postgres":
            query = query.replace("?", "%s")
        return self.connection.execute(query, params)

    def commit(self) -> None:
        self.connection.commit()

    def close(self) -> None:
        self.connection.close()


def is_postgres() -> bool:
    return bool(DATABASE_URL)


def is_production() -> bool:
    return os.environ.get("APP_ENV", "").strip().lower() == "production"


def validate_production_config() -> None:
    """Fail closed when a production account would use an unsafe password."""
    if not is_production():
        return

    invalid: list[str] = []
    for key in PRODUCTION_PASSWORD_KEYS:
        value = os.environ.get(key)
        if value is None or not value.strip():
            invalid.append(f"{key} is missing or empty")
        elif value in BLOCKED_PRODUCTION_PASSWORDS:
            invalid.append(f"{key} uses a blocked development password")

    if invalid:
        raise RuntimeError("Invalid production password configuration: " + "; ".join(invalid))


def string_agg_expr(value: str) -> str:
    if is_postgres():
        return f"STRING_AGG({value}, ',')"
    return f"GROUP_CONCAT({value})"


def connect() -> Database:
    if DATABASE_URL:
        import psycopg
        from psycopg.rows import dict_row

        return Database(psycopg.connect(DATABASE_URL, row_factory=dict_row), "postgres")

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return Database(conn, "sqlite")


@contextmanager
def get_db() -> Iterator[Database]:
    conn = connect()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _table_columns(db: Database, table_name: str) -> set[str]:
    if db.backend == "postgres":
        rows = db.execute(
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name = ?
            """,
            (table_name,),
        ).fetchall()
        return {row["column_name"] for row in rows}

    rows = db.execute(f"PRAGMA table_info({table_name})").fetchall()
    return {row["name"] for row in rows}


def ensure_shared_user_schema() -> None:
    """Keep the shared users table compatible with the vocabulary trainer."""
    migrations = [
        ("username", "ALTER TABLE users ADD COLUMN username TEXT"),
        ("email", "ALTER TABLE users ADD COLUMN email TEXT"),
        ("status", "ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'"),
        ("reviewed_by", "ALTER TABLE users ADD COLUMN reviewed_by INTEGER"),
        ("reviewed_at", "ALTER TABLE users ADD COLUMN reviewed_at TEXT"),
        ("rejection_reason", "ALTER TABLE users ADD COLUMN rejection_reason TEXT"),
        ("last_login_at", "ALTER TABLE users ADD COLUMN last_login_at TEXT"),
    ]

    with get_db() as db:
        if db.backend == "postgres":
            db.execute("SELECT pg_advisory_xact_lock(4030404)")
        columns = _table_columns(db, "users")
        for column_name, statement in migrations:
            if column_name not in columns:
                db.execute(statement)
                columns.add(column_name)

        rows = db.execute(
            "SELECT id, username, email FROM users WHERE email IS NULL OR email = ''"
        ).fetchall()
        for row in rows:
            username = (row["username"] or "").strip().lower()
            if username:
                db.execute(
                    "UPDATE users SET email = ? WHERE id = ?",
                    (f"{username}@legacy.local", row["id"]),
                )

        rows = db.execute(
            "SELECT id, username, email FROM users WHERE username IS NULL OR username = ''"
        ).fetchall()
        for row in rows:
            email = (row["email"] or "").strip().lower()
            if email:
                db.execute("UPDATE users SET username = ? WHERE id = ?", (email, row["id"]))

        db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_shared ON users(email)")
        db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_shared ON users(username)")
        db.execute("CREATE INDEX IF NOT EXISTS idx_users_status ON users(status)")

        if db.backend == "postgres":
            db.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check")
            db.execute(
                "ALTER TABLE users ADD CONSTRAINT users_role_check "
                "CHECK (role IN ('admin', 'learner', 'student'))"
            )


def schema_statements() -> list[str]:
    binary = "BYTEA" if is_postgres() else "BLOB"
    user_id = "id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY" if is_postgres() else "id INTEGER PRIMARY KEY AUTOINCREMENT"
    attempt_id = (
        "id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY"
        if is_postgres()
        else "id INTEGER PRIMARY KEY AUTOINCREMENT"
    )
    return [
        f"""
        CREATE TABLE IF NOT EXISTS official_pages (
            doc TEXT NOT NULL,
            page INTEGER NOT NULL,
            image {binary} NOT NULL,
            PRIMARY KEY (doc, page)
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS users (
            {user_id},
            username TEXT NOT NULL UNIQUE,
            email TEXT UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('student', 'learner', 'admin')),
            status TEXT NOT NULL DEFAULT 'approved'
                CHECK(status IN ('pending', 'approved', 'rejected', 'suspended')),
            display_name TEXT NOT NULL,
            reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            reviewed_at TEXT,
            rejection_reason TEXT,
            last_login_at TEXT,
            created_at TEXT NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS login_attempts (
            key TEXT PRIMARY KEY,
            failed_count INTEGER NOT NULL DEFAULT 0,
            window_started_at TEXT NOT NULL,
            blocked_until TEXT
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS questions (
            id TEXT PRIMARY KEY,
            source_file TEXT NOT NULL,
            type TEXT NOT NULL,
            difficulty INTEGER NOT NULL,
            stem TEXT NOT NULL,
            code TEXT NOT NULL DEFAULT '',
            options_json TEXT NOT NULL,
            answer_json TEXT NOT NULL,
            explanation TEXT NOT NULL,
            common_mistake TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS concepts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            unit TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT ''
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS lessons (
            id TEXT PRIMARY KEY,
            source_file TEXT NOT NULL,
            unit TEXT NOT NULL,
            title TEXT NOT NULL,
            order_index INTEGER NOT NULL,
            content_json TEXT NOT NULL,
            goals_json TEXT NOT NULL,
            common_mistakes_json TEXT NOT NULL,
            checkpoint_question_ids_json TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS question_concepts (
            question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
            concept_id TEXT NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
            weight REAL NOT NULL DEFAULT 1.0,
            PRIMARY KEY (question_id, concept_id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS lesson_concepts (
            lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
            concept_id TEXT NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
            PRIMARY KEY (lesson_id, concept_id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS lesson_progress (
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
            status TEXT NOT NULL DEFAULT 'not_started'
                CHECK(status IN ('not_started', 'in_progress', 'completed')),
            last_viewed_at TEXT,
            completed_at TEXT,
            checkpoint_correct_count INTEGER NOT NULL DEFAULT 0,
            checkpoint_total_count INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, lesson_id)
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS attempts (
            {attempt_id},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
            selected_answer_json TEXT NOT NULL,
            is_correct INTEGER NOT NULL,
            used_hint INTEGER NOT NULL DEFAULT 0,
            ran_code INTEGER NOT NULL DEFAULT 0,
            elapsed_seconds INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS review_sessions (
            {attempt_id},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            started_at TEXT NOT NULL,
            last_answered_at TEXT,
            answered_count INTEGER NOT NULL DEFAULT 0,
            correct_count INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            level INTEGER NOT NULL,
            estimated_minutes INTEGER NOT NULL,
            concepts_json TEXT NOT NULL,
            description TEXT NOT NULL,
            instructions TEXT NOT NULL,
            starter_code TEXT NOT NULL,
            tests_json TEXT NOT NULL,
            hint TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS project_progress (
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            status TEXT NOT NULL DEFAULT 'not_started'
                CHECK(status IN ('not_started', 'in_progress', 'completed')),
            attempts INTEGER NOT NULL DEFAULT 0,
            tests_passed INTEGER NOT NULL DEFAULT 0,
            tests_total INTEGER NOT NULL DEFAULT 0,
            started_at TEXT,
            last_activity_at TEXT,
            completed_at TEXT,
            PRIMARY KEY (user_id, project_id)
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS concept_mastery (
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            concept_id TEXT NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
            mastery_score INTEGER NOT NULL DEFAULT 50,
            last_practiced_at TEXT,
            wrong_streak INTEGER NOT NULL DEFAULT 0,
            correct_streak INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, concept_id)
        )
        """,
    ]


def init_db() -> None:
    validate_production_config()
    with get_db() as db:
        for statement in schema_statements():
            db.execute(statement)

    ensure_shared_user_schema()
    seed_questions()
    seed_lessons()
    seed_projects()
    seed_users()


def concept_name(concept_id: str) -> str:
    return concept_id.replace("-", " ")


def unit_from_source(source_file: str) -> str:
    if source_file.startswith("01-"):
        return "第 1 講"
    if source_file.startswith("02-"):
        return "第 2 講"
    if source_file.startswith("03-"):
        return "第 3 講"
    if source_file.startswith("04-"):
        return "第 4 講"
    if source_file.startswith("05-"):
        return "第 5 講"
    if source_file.startswith("06-"):
        return "第 6 講"
    if source_file.startswith("07-"):
        return "第 7 講"
    if source_file.startswith("08-"):
        return "第 8 講"
    if source_file.startswith("09-"):
        return "第 9 講"
    if source_file.startswith("10-"):
        return "第 10 講"
    return ""


def load_questions() -> list[dict[str, Any]]:
    questions: list[dict[str, Any]] = []
    for path in sorted((ROOT / "content").glob("questions*.json")):
        questions.extend(json.loads(path.read_text(encoding="utf-8")))
    return questions


def load_misconception_question_ids() -> set[str]:
    mappings = json.loads(MISCONCEPTION_QUESTIONS_PATH.read_text(encoding="utf-8"))
    return {
        question_id
        for lesson_mappings in mappings.values()
        for question_ids in lesson_mappings
        for question_id in question_ids
    }


def seed_questions() -> None:
    questions = load_questions()
    with get_db() as db:
        # JSON is the source of truth. Keep historical rows for attempts, but
        # remove deleted content from all active queries.
        db.execute("UPDATE questions SET is_active = 0")
        for question in questions:
            db.execute(
                """
                INSERT INTO questions (
                    id, source_file, type, difficulty, stem, code, options_json,
                    answer_json, explanation, common_mistake, is_active
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                ON CONFLICT(id) DO UPDATE SET
                    source_file=excluded.source_file,
                    type=excluded.type,
                    difficulty=excluded.difficulty,
                    stem=excluded.stem,
                    code=excluded.code,
                    options_json=excluded.options_json,
                    answer_json=excluded.answer_json,
                    explanation=excluded.explanation,
                    common_mistake=excluded.common_mistake,
                    is_active=1
                """,
                (
                    question["id"],
                    question["source_file"],
                    question["type"],
                    question["difficulty"],
                    question["stem"],
                    question.get("code", ""),
                    json.dumps(question["options"], ensure_ascii=False),
                    json.dumps(question["answer"], ensure_ascii=False),
                    question["explanation"],
                    question["common_mistake"],
                ),
            )
            db.execute("DELETE FROM question_concepts WHERE question_id = ?", (question["id"],))
            for concept_id in question["concepts"]:
                db.execute(
                    """
                    INSERT INTO concepts (id, name, unit, description)
                    VALUES (?, ?, ?, '')
                    ON CONFLICT(id) DO UPDATE SET
                        name=excluded.name,
                        unit=CASE WHEN concepts.unit = '' THEN excluded.unit ELSE concepts.unit END
                    """,
                    (concept_id, concept_name(concept_id), unit_from_source(question["source_file"])),
                )
                db.execute(
                    "INSERT INTO question_concepts (question_id, concept_id, weight) VALUES (?, ?, 1.0)",
                    (question["id"], concept_id),
                )


def seed_lessons() -> None:
    lessons = json.loads(LESSONS_PATH.read_text(encoding="utf-8"))
    with get_db() as db:
        db.execute("UPDATE lessons SET is_active = 0")
        for lesson in lessons:
            db.execute(
                """
                INSERT INTO lessons (
                    id, source_file, unit, title, order_index, content_json,
                    goals_json, common_mistakes_json, checkpoint_question_ids_json, is_active
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                ON CONFLICT(id) DO UPDATE SET
                    source_file=excluded.source_file,
                    unit=excluded.unit,
                    title=excluded.title,
                    order_index=excluded.order_index,
                    content_json=excluded.content_json,
                    goals_json=excluded.goals_json,
                    common_mistakes_json=excluded.common_mistakes_json,
                    checkpoint_question_ids_json=excluded.checkpoint_question_ids_json,
                    is_active=1
                """,
                (
                    lesson["id"],
                    lesson["source_file"],
                    lesson["unit"],
                    lesson["title"],
                    lesson["order"],
                    json.dumps(lesson["body"], ensure_ascii=False),
                    json.dumps(lesson["goals"], ensure_ascii=False),
                    json.dumps(lesson["common_mistakes"], ensure_ascii=False),
                    json.dumps(lesson["checkpoint_question_ids"], ensure_ascii=False),
                ),
            )
            db.execute("DELETE FROM lesson_concepts WHERE lesson_id = ?", (lesson["id"],))
            for concept_id in lesson["concepts"]:
                db.execute(
                    """
                    INSERT INTO concepts (id, name, unit, description)
                    VALUES (?, ?, ?, '')
                    ON CONFLICT(id) DO UPDATE SET
                        name=excluded.name,
                        unit=CASE WHEN concepts.unit = '' THEN excluded.unit ELSE concepts.unit END
                    """,
                    (concept_id, concept_name(concept_id), lesson["unit"]),
                )
                db.execute(
                    "INSERT INTO lesson_concepts (lesson_id, concept_id) VALUES (?, ?)",
                    (lesson["id"], concept_id),
                )


def seed_projects() -> None:
    projects = json.loads(PROJECTS_PATH.read_text(encoding="utf-8"))
    with get_db() as db:
        db.execute("UPDATE projects SET is_active = 0")
        for project in projects:
            db.execute(
                """
                INSERT INTO projects (
                    id, title, level, estimated_minutes, concepts_json, description,
                    instructions, starter_code, tests_json, hint, is_active
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                ON CONFLICT(id) DO UPDATE SET
                    title=excluded.title,
                    level=excluded.level,
                    estimated_minutes=excluded.estimated_minutes,
                    concepts_json=excluded.concepts_json,
                    description=excluded.description,
                    instructions=excluded.instructions,
                    starter_code=excluded.starter_code,
                    tests_json=excluded.tests_json,
                    hint=excluded.hint,
                    is_active=1
                """,
                (
                    project["id"],
                    project["title"],
                    project["level"],
                    project["estimated_minutes"],
                    json.dumps(project["concepts"], ensure_ascii=False),
                    project["description"],
                    project["instructions"],
                    json.dumps(project["example"], ensure_ascii=False),
                    json.dumps(project["tests"], ensure_ascii=False),
                    project["hint"],
                ),
            )


def shared_email(env_key: str, username: str) -> str:
    configured = os.environ.get(env_key, "").strip().lower()
    if configured:
        return configured
    if "@" in username:
        return username.strip().lower()
    return f"{username.strip().lower()}@legacy.local"


def role_for_insert(db: Database, desired_role: str) -> str:
    if desired_role != "student" or db.backend != "sqlite":
        return desired_role
    table = db.execute(
        "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'"
    ).fetchone()
    if table and "'student'" not in (table["sql"] or ""):
        return "learner"
    return desired_role


def seed_user_configs() -> list[dict[str, str]]:
    admin_username = os.environ.get("ADMIN_USERNAME", "admin").strip()
    student1_username = os.environ.get("STUDENT1_USERNAME", "student1").strip()
    student2_username = os.environ.get("STUDENT2_USERNAME", "student2").strip()
    return [
        {
            "username": admin_username,
            "email": shared_email("ADMIN_EMAIL", admin_username),
            "password": os.environ.get("ADMIN_PASSWORD", "admin123"),
            "password_key": "ADMIN_PASSWORD",
            "default_password": "admin123",
            "role": "admin",
            "display_name": "管理者",
        },
        {
            "username": student1_username,
            "email": shared_email("STUDENT1_EMAIL", student1_username),
            "password": os.environ.get("STUDENT1_PASSWORD", "student123"),
            "password_key": "STUDENT1_PASSWORD",
            "default_password": "student123",
            "role": "student",
            "display_name": "柚子",
        },
        {
            "username": student2_username,
            "email": shared_email("STUDENT2_EMAIL", student2_username),
            "password": os.environ.get("STUDENT2_PASSWORD", "student123"),
            "password_key": "STUDENT2_PASSWORD",
            "default_password": "student123",
            "role": "student",
            "display_name": "嫺嫺",
        },
    ]


def seed_users() -> None:
    configs = seed_user_configs()
    with get_db() as db:
        for config in configs:
            if is_production() and config["password_key"] not in os.environ:
                continue
            exists = db.execute(
                "SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1",
                (config["username"], config["email"]),
            ).fetchone()
            if exists:
                role = (
                    config["role"]
                    if config["role"] == "admin"
                    else exists["role"] if exists["role"] in {"student", "learner"} else config["role"]
                )
                username = exists["username"] or config["username"]
                email = (
                    config["email"]
                    if not exists["email"] or exists["email"].endswith("@legacy.local")
                    else exists["email"]
                )
                profile_changed = (
                    exists["role"] != role
                    or exists["display_name"] != config["display_name"]
                    or exists["username"] != username
                    or exists["email"] != email
                )
                if profile_changed:
                    db.execute(
                        """
                        UPDATE users
                        SET username = ?, email = ?, role = ?, display_name = ?
                        WHERE id = ?
                        """,
                        (
                            username,
                            email,
                            role,
                            config["display_name"],
                            exists["id"],
                        ),
                    )
                continue
            db.execute(
                """
                INSERT INTO users (username, email, password_hash, role, status, display_name, created_at)
                VALUES (?, ?, ?, ?, 'approved', ?, ?)
                """,
                (
                    config["username"],
                    config["email"],
                    hash_password(config["password"]),
                    role_for_insert(db, config["role"]),
                    config["display_name"],
                    utcnow(),
                ),
            )


def session_expiry() -> str:
    return (datetime.now(UTC) + timedelta(days=7)).isoformat()
