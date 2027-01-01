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

def test_evidence_matches_retrieved_context():

    resume = "Developed SQL queries. Built Python applications."

    retrieved_chunks = [
        "Developed SQL queries."
    ]

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(
                skill="SQL",
                evidence="Developed SQL queries."
            )
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates SQL experience."
    )

    result = validate_evidence(
        analysis,
        resume,
        retrieved_chunks
    )

    assert result == analysis


def test_evidence_outside_retrieved_context():

    resume = "Developed SQL queries. Built Python applications."

    retrieved_chunks = [
        "Developed SQL queries."
    ]

    analysis = ResumeAnalysis(
        matchingSkills=[
            SkillMatch(
                skill="Python",
                evidence="Built Python applications."
            )
        ],
        notDemonstratedSkills=[],
        recommendations=[],
        summary="Demonstrates Python experience."
    )

    with pytest.raises(ValueError):
        validate_evidence(
            analysis,
            resume,
            retrieved_chunks
        )

def test_rag_analysis_retry(monkeypatch):

    import ai_service

    resume = "Developed SQL queries. Built Python applications."
    job = "Looking for SQL development experience."

    chunks = ["Developed SQL queries."]

    retrieval_calls = []
    generation_calls = []

    def fake_retrieve(resume_text, job_description, top_k):

        retrieval_calls.append(resume_text)

        assert job_description == job
        assert top_k == 5

        return chunks

    def fake_generate(
        retrieved_chunks,
        job_description,
        retry_instruction=""
    ):

        assert retrieved_chunks == chunks
        assert job_description == job

        generation_calls.append(retry_instruction)

        if not retry_instruction:
            return ResumeAnalysis(
                matchingSkills=[
                    SkillMatch(
                        skill="Python",
                        evidence="Built Python applications."
                    )
                ],
                notDemonstratedSkills=[],
                recommendations=[],
                summary="Unsupported retrieved evidence."
            )

        return ResumeAnalysis(
            matchingSkills=[
                SkillMatch(
                    skill="SQL",
                    evidence="Developed SQL queries."
                )
            ],
            notDemonstratedSkills=[],
            recommendations=[],
            summary="Demonstrates SQL experience."
        )

    monkeypatch.setattr(
        ai_service,
        "retrieve_relevant_chunks",
        fake_retrieve
    )

    monkeypatch.setattr(
        ai_service,
        "generate_analysis",
        fake_generate
    )

    result = ai_service.analyze_resume(resume, job)

    assert result.matchingSkills[0].skill == "SQL"
    assert len(retrieval_calls) == 1
    assert len(generation_calls) == 2
    assert generation_calls[1] != ""