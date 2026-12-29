from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime


class ScanRequest(BaseModel):
    code: str = Field(..., min_length=10, max_length=50000, description="Source code to analyze")
    language: str = Field(..., pattern="^(python|javascript|html)$", description="Programming language")
    review_type: str = Field(..., pattern="^(quick|full|security)$", description="Type of review")
    requirements: Optional[str] = Field(None, max_length=10000, description="Optional requirements.txt content")
    parent_session_id: Optional[str] = Field(None, description="Previous session ID for comparison")

    @field_validator('code')
    @classmethod
    def code_not_whitespace(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Code cannot be whitespace only")
        return v.replace('\x00', '')


class Finding(BaseModel):
    id: Optional[str] = None
    rule_id: str
    category: str
    severity: str
    line_no: Optional[int]
    title: str
    description: str
    fix: str
    ai_explanation: str = ""
    fix_code: str = ""


class ComparisonResult(BaseModel):
    resolved: List[str]
    still_open: List[str]
    new: List[str]


class ScanResponse(BaseModel):
    session_id: str
    overall_score: int
    grade: str
    summary_counts: Dict[str, int]
    findings: List[Finding]
    warnings: List[str]
    ai_status: str
    comparison: Optional[ComparisonResult] = None


class IssueStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(open|acknowledged|in_progress|resolved|ignored)$")


class SessionResponse(BaseModel):
    id: str
    created_at: datetime
    language: str
    review_type: str
    overall_score: int
    grade: str
    code_length: int
    findings: List[Finding]


class HistoryResponse(BaseModel):
    patterns: List[Dict[str, Any]]


class AnalyticsResponse(BaseModel):
    scans_per_day: Dict[str, int]
    grade_distribution: Dict[str, int]
    top_categories: List[Dict[str, Any]]


class HealthResponse(BaseModel):
    status: str
    timestamp: datetime


class ChatRequest(BaseModel):
    session_id: str = Field(..., description="The review session ID")
    finding_id: str = Field(..., description="The finding ID to chat about")
    message: str = Field(..., min_length=1, max_length=1000, description="User's question")
    conversation_history: List[Dict[str, str]] = Field(default_factory=list, description="Previous messages in this conversation")


class ChatResponse(BaseModel):
    response: str
    remaining_messages: int
    message_limit: int


# Authentication schemas
class UserSignup(BaseModel):
    email: str = Field(..., description="User email")
    password: str = Field(..., min_length=8, max_length=100, description="User password")
    full_name: str = Field(..., min_length=2, max_length=100, description="User full name")
    security_question_1: str = Field(..., description="First security question")
    security_answer_1: str = Field(..., min_length=2, description="Answer to first security question")
    security_question_2: str = Field(..., description="Second security question")
    security_answer_2: str = Field(..., min_length=2, description="Answer to second security question")

    @field_validator('email')
    @classmethod
    def email_format(cls, v: str) -> str:
        if '@' not in v or '.' not in v.split('@')[-1]:
            raise ValueError('Invalid email format')
        return v.lower()

    @field_validator('password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class UserLogin(BaseModel):
    email: str = Field(..., description="User email")
    password: str = Field(..., description="User password")


class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., description="User email")


class ResetPasswordRequest(BaseModel):
    email: str = Field(..., description="User email")
    security_answer_1: str = Field(..., description="Answer to first security question")
    security_answer_2: str = Field(..., description="Answer to second security question")
    new_password: str = Field(..., min_length=8, max_length=100, description="New password")

    @field_validator('new_password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    is_admin: bool
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    security_question_1: Optional[str] = None
    security_answer_1: Optional[str] = None
    security_question_2: Optional[str] = None
    security_answer_2: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., description="Current password")
    new_password: str = Field(..., min_length=8, max_length=100, description="New password")

    @field_validator('new_password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class SecurityQuestionsResponse(BaseModel):
    has_security_questions: bool
    security_question_1: Optional[str] = None
    security_question_2: Optional[str] = None
