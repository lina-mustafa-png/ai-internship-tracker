import pytest
import rag_service

from rag_service import (
    chunk_text,
    cosine_similarity,
    retrieve_relevant_chunks
)


def test_chunk_text():

    result = chunk_text(
        "one two three four five six",
        chunk_size=4,
        overlap=2
    )

    assert result == [
        "one two three four",
        "three four five six"
    ]


def test_empty_text():

    assert chunk_text("") == []
    assert chunk_text("   ") == []


def test_invalid_overlap():

    with pytest.raises(ValueError):
        chunk_text(
            "Example text",
            chunk_size=4,
            overlap=4
        )


def test_identical_vectors():

    result = cosine_similarity(
        [1.0, 0.0],
        [1.0, 0.0]
    )

    assert result == pytest.approx(1.0)


def test_orthogonal_vectors():

    result = cosine_similarity(
        [1.0, 0.0],
        [0.0, 1.0]
    )

    assert result == pytest.approx(0.0)


def test_zero_vector():

    result = cosine_similarity(
        [0.0, 0.0],
        [1.0, 0.0]
    )

    assert result == 0.0


def test_retrieve_relevant_chunks(monkeypatch):

    resume = (
        "Developed applications using Python."
        "\n\n"
        "Designed databases using SQL."
    )

    job_description = "SQL database development"

    def fake_embeddings(texts):

        if texts[0].startswith("search_document:"):
            return [
                [1.0, 0.0],
                [0.0, 1.0]
            ]

        assert texts[0].startswith("search_query:")

        return [[0.0, 1.0]]

    monkeypatch.setattr(
        rag_service,
        "generate_embeddings",
        fake_embeddings
    )

    result = retrieve_relevant_chunks(
        resume,
        job_description,
        top_k=1
    )

    assert result == [
        "Designed databases using SQL."
    ]


def test_empty_resume():

    assert retrieve_relevant_chunks(
        "",
        "Python developer"
    ) == []


def test_empty_job_description():

    assert retrieve_relevant_chunks(
        "Python development experience",
        ""
    ) == []