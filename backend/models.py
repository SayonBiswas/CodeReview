import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text, Index, Boolean
from sqlalchemy.orm import relationship
from .database import Base

class ScanSession(Base):
    __tablename__ = "scan_sessions"

    # Using UUID strings for cross-database compatibility (SQLite/Postgres)
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    language = Column(String, nullable=False)
    review_type = Column(String, nullable=False)
    overall_score = Column(Integer, nullable=True)
    grade = Column(String, nullable=True)
    code_length = Column(Integer, nullable=False)
    code_hash = Column(String, index=True, nullable=False)
    client_id = Column(String, index=True, nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=True, index=True)
    parent_session_id = Column(String, ForeignKey("scan_sessions.id"), nullable=True)

    # Relationship (1:N)
    review_items = relationship("ReviewItem", back_populates="session", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<ScanSession(id={self.id}, language={self.language}, score={self.overall_score})>"

class ReviewItem(Base):
    __tablename__ = "review_items"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    session_id = Column(String, ForeignKey("scan_sessions.id"), nullable=False, index=True)
    category = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    line_number = Column(Integer, nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    ai_explanation = Column(Text, nullable=True)
    fix_suggestion = Column(Text, nullable=True)
    status = Column(String, default="open")
    rule_id = Column(String, nullable=True)

    # Relationship (N:1)
    session = relationship("ScanSession", back_populates="review_items")

    def __repr__(self):
        return f"<ReviewItem(id={self.id}, severity={self.severity}, status={self.status})>"

class MistakePattern(Base):
    __tablename__ = "mistake_patterns"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    client_id = Column(String, index=True, nullable=False)
    language = Column(String, nullable=False)
    pattern_type = Column(String, nullable=False)  # e.g., "hardcoded_api_key", "bare_except"
    title = Column(String, nullable=False)  # Human-readable title
    description = Column(Text, nullable=False)  # Issue description
    fix = Column(Text, nullable=False)  # Suggested fix
    occurrence_count = Column(Integer, default=1)
    last_seen = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index('idx_client_language_pattern', 'client_id', 'language', 'pattern_type', unique=True),
    )

    def __repr__(self):
        return f"<MistakePattern(pattern={self.pattern_type}, count={self.occurrence_count})>"


class ChatUsage(Base):
    __tablename__ = "chat_usage"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    client_id = Column(String, index=True, nullable=False)
    session_id = Column(String, ForeignKey("scan_sessions.id"), nullable=False, index=True)
    message_count = Column(Integer, default=0)
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    __table_args__ = (
        Index('idx_client_session_date', 'client_id', 'session_id', 'date', unique=True),
    )

    def __repr__(self):
        return f"<ChatUsage(session={self.session_id}, count={self.message_count})>"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_login = Column(DateTime, nullable=True)

    # Security questions for password reset
    security_question_1 = Column(String, nullable=True)
    security_answer_1 = Column(String, nullable=True)
    security_question_2 = Column(String, nullable=True)
    security_answer_2 = Column(String, nullable=True)

    # Relationship with scan sessions
    sessions = relationship("ScanSession", backref="user", foreign_keys="ScanSession.user_id")

    def __repr__(self):
        return f"<User(email={self.email}, is_admin={self.is_admin})>"