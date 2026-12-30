import pytest
from ai_service import SkillMatch, ResumeAnalysis, validate_evidence

# arrange, act, assert (AAA)
def test_valid_evidence():
    resume = "Developed SQL queries for an Oracle database."

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(
                skill="SQL",
                evidence="Developed SQL queries"
            )
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates SQL experience."
    )

    result = validate_evidence(analysis, resume)

    assert result == analysis

def test_invalid_evidence():
    resume = "Developed SQL queries for an Oracle database."

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(
                skill="Python",
                evidence="Developed Python scripts"
            )
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates Python experience."
    )

    with pytest.raises(ValueError):
        validate_evidence(analysis, resume)

def test_empty_evidence():
    resume = "Developed SQL queries."

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(skill="SQL", evidence="")
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates SQL experience."
    )

    with pytest.raises(ValueError):
        validate_evidence(analysis, resume)

def test_whitespace_normalization():
    resume = "Developed SQL\nqueries for an Oracle database."

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(
                skill="SQL",
                evidence = "Developed SQL queries"
            )
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates SQL experience."
    )

    result = validate_evidence(analysis, resume)

    assert result == analysis