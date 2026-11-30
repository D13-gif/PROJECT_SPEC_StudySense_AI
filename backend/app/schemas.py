from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


StrictNumber = int | float


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    age: StrictNumber = Field(ge=17, le=29)
    gender: Literal["Female", "Male", "Other"]
    study_hours_per_day: StrictNumber = Field(ge=0.5, le=10)
    sleep_hours: StrictNumber = Field(ge=3, le=10)
    phone_usage_hours: StrictNumber = Field(ge=0.5, le=12)
    social_media_hours: StrictNumber = Field(ge=0, le=8)
    youtube_hours: StrictNumber = Field(ge=0, le=6)
    gaming_hours: StrictNumber = Field(ge=0, le=6)
    breaks_per_day: StrictNumber = Field(ge=1, le=14)
    coffee_intake_mg: StrictNumber = Field(ge=0, le=499)
    exercise_minutes: StrictNumber = Field(ge=0, le=119)
    assignments_completed: StrictNumber = Field(ge=0, le=19)
    attendance_percentage: StrictNumber = Field(ge=40, le=100)
    stress_level: StrictNumber = Field(ge=1, le=10)
    focus_score: StrictNumber = Field(ge=30, le=99)


class PredictionResponse(BaseModel):
    predicted_score: float
    target: str
    model_name: str
    input_summary: dict[str, StrictNumber | str]
    limitation: str


class ApiErrorResponse(BaseModel):
    detail: str
    code: str
