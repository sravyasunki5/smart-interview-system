from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

# Reference answers for common interview questions
REFERENCE_ANSWERS = {
    "tell me about yourself":
        "I am a software engineer with experience in full-stack development. I have worked on projects involving React, Node.js, and databases. I enjoy solving complex problems and building user-friendly applications.",
    "what is object oriented programming":
        "Object-oriented programming is a paradigm based on objects that contain data and methods. The four key principles are encapsulation, inheritance, polymorphism, and abstraction.",
    "what is oop":
        "Object-oriented programming is a paradigm based on objects that contain data and methods. The four key principles are encapsulation, inheritance, polymorphism, and abstraction.",
    "what is a linked list":
        "A linked list is a linear data structure where each element called a node contains data and a pointer to the next node. Unlike arrays, linked lists allow efficient insertion and deletion.",
    "explain recursion":
        "Recursion is a technique where a function calls itself to solve a problem by breaking it into smaller subproblems until reaching a base case that stops the recursion.",
    "what is time complexity":
        "Time complexity describes how the runtime of an algorithm grows relative to the input size, expressed in Big O notation such as O(n), O(log n), or O(n squared).",
    "what is a rest api":
        "A REST API is an interface that follows representational state transfer principles. It uses HTTP methods like GET, POST, PUT, and DELETE to perform operations on resources identified by URLs.",
    "what is sql nosql":
        "SQL databases are relational and use structured tables with fixed schemas. NoSQL databases are non-relational and store data as documents, key-value pairs, or graphs, offering more flexibility.",
    "what are your strengths":
        "My strengths include strong problem solving skills, ability to learn quickly, attention to detail, and effective communication. I work well both independently and in a team environment.",
    "where do you see yourself in 5 years":
        "In five years I see myself as a senior engineer leading projects and mentoring junior developers. I want to deepen my expertise in system design and contribute to impactful products.",
    "what is garbage collection":
        "Garbage collection is an automatic memory management process that identifies and frees memory occupied by objects that are no longer in use, preventing memory leaks.",
}

class NLPInput(BaseModel):
    question: str
    answer:   str

def simple_similarity(text1: str, text2: str) -> float:
    """Simple word-overlap similarity — works without any ML library."""
    words1 = set(text1.lower().split())
    words2 = set(text2.lower().split())
    # Remove stopwords
    stopwords = {"a","an","the","is","are","was","were","be","been","being",
                 "have","has","had","do","does","did","will","would","could",
                 "should","may","might","shall","can","i","you","he","she","it",
                 "we","they","my","your","his","her","its","our","their","and",
                 "or","but","in","on","at","to","for","of","with","by","from"}
    words1 -= stopwords
    words2 -= stopwords
    if not words1 or not words2:
        return 0.0
    intersection = words1 & words2
    union        = words1 | words2
    return len(intersection) / len(union)

def bert_similarity(text1: str, text2: str) -> float:
    """Sentence-BERT similarity — used if library is available."""
    from sentence_transformers import SentenceTransformer, util
    model  = SentenceTransformer('all-MiniLM-L6-v2')
    e1     = model.encode(text1, convert_to_tensor=True)
    e2     = model.encode(text2, convert_to_tensor=True)
    return float(util.cos_sim(e1, e2))

@router.post("/evaluate")
async def evaluate_answer(data: NLPInput):
    q_lower = data.question.lower().strip()
    a_lower = data.answer.lower().strip()

    # Find best matching reference question
    best_ref_q   = None
    best_ref_a   = None
    best_sim     = 0.0

    for ref_q, ref_a in REFERENCE_ANSWERS.items():
        sim = simple_similarity(q_lower, ref_q)
        if sim > best_sim:
            best_sim   = sim
            best_ref_q = ref_q
            best_ref_a = ref_a

    # Try Sentence-BERT for higher accuracy if available
    try:
        if best_ref_a:
            relevance = bert_similarity(a_lower, best_ref_a)
        else:
            relevance = 0.5
    except Exception:
        # Fallback to simple overlap
        if best_ref_a:
            relevance = simple_similarity(a_lower, best_ref_a)
        else:
            relevance = simple_similarity(a_lower, q_lower) * 0.8

    relevance_score = min(round(relevance * 100), 100)
    word_count      = len(data.answer.split())

    # Clarity based on word count and sentence structure
    if word_count < 10:
        clarity_score = 20
    elif word_count < 30:
        clarity_score = 55
    elif word_count <= 150:
        clarity_score = min(100, 60 + word_count // 3)
    else:
        clarity_score = max(60, 100 - (word_count - 150) // 5)

    # Generate contextual suggestions
    suggestions = []
    if relevance_score < 40:
        suggestions.append("Your answer does not seem to address the question. Re-read the question carefully.")
    elif relevance_score < 65:
        suggestions.append("You touched on some relevant points, but missed key concepts. Expand on the core idea.")
    else:
        suggestions.append("Good relevance! You covered the main concepts well.")

    if word_count < 20:
        suggestions.append("Your answer is too short. Add an example or briefly explain how/why.")
    elif word_count > 250:
        suggestions.append("Try to be more concise — aim for 3–5 focused sentences in technical interviews.")

    if best_sim < 0.2:
        suggestions.append("This question was not in the standard question bank. Structure your answer as: Definition → Example → Use case.")

    feedback = (
        f"Your answer is approximately {relevance_score}% relevant to the expected response. "
        f"Word count: {word_count}."
    )

    return {
        "clarityScore":   clarity_score,
        "relevanceScore": relevance_score,
        "feedback":       feedback,
        "suggestions":    suggestions
    }
