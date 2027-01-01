from ollama import Client
import math
import re


client = Client(
    host="http://127.0.0.1:11434",
    timeout=180
)

EMBEDDING_MODEL = "nomic-embed-text"

# splits documents into smaller, overlapping sections
def chunk_text(
    text: str,
    chunk_size: int = 80,
    overlap: int = 20
) -> list[str]:

    if not 0 <= overlap < chunk_size:
        raise ValueError("Overlap must be smaller than chunk size.")

    chunks = []

    paragraphs = re.split(r"\n\s*\n", text.strip())

    for paragraph in paragraphs:
        words = paragraph.split()
        start = 0

        while start < len(words):
            end = min(start + chunk_size, len(words))
            chunk = " ".join(words[start:end])
            chunks.append(chunk)

            if end == len(words):
                break

            start = end - overlap

    return chunks

# converts text into numerical vectors using Ollama
def generate_embeddings(
    texts: list[str]
) -> list[list[float]]:

    response = client.embed(
        model=EMBEDDING_MODEL,
        input=texts
    )

    return response.embeddings

# measures semantic similarity between two vectors -> find match based on meaning not just exact word match
def cosine_similarity(
    vector_a: list[float],
    vector_b: list[float]
) -> float:

    dot_product = sum(
        a * b for a, b in zip(vector_a, vector_b)
    )

    magnitude_a = math.sqrt(
        sum(a * a for a in vector_a)
    )

    magnitude_b = math.sqrt(
        sum(b * b for b in vector_b)
    )

    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0

    return dot_product / (magnitude_a * magnitude_b)

# ranks resume sections by relevance to a job description
def retrieve_relevant_chunks(
    resume_text: str,
    job_description: str,
    top_k: int = 5
) -> list[str]:

    chunks = chunk_text(resume_text)
    queries = chunk_text(job_description)

    if not chunks or not queries or top_k <= 0:
        return []

    document_embeddings = generate_embeddings([
        f"search_document: {chunk}"
        for chunk in chunks
    ])

    query_embeddings = generate_embeddings([
        f"search_query: {query}"
        for query in queries
    ])

    ranked_chunks = []

    for chunk, embedding in zip(chunks, document_embeddings):

        similarity = max(
            cosine_similarity(query_embedding, embedding)
            for query_embedding in query_embeddings
        )

        ranked_chunks.append((similarity, chunk))

    ranked_chunks.sort(
        key=lambda item: item[0],
        reverse=True
    )

    return [
        chunk
        for score, chunk in ranked_chunks[:top_k]
    ]