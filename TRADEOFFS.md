# Tradeoffs & Architecture Choices

## Problem Selection Rationale
I chose the **"MumzMilestone Guide"** because it addresses a fundamental gap in the e-commerce journey for mothers: the transition from "what is happening to my child?" to "what should I buy?". Standard keyword search fails here because it requires the mother to already know the solution. By positioning the AI as a concierge that handles milestones, we move Mumzworld from a utility store to a parenting partner.

## Architecture
- **Engine:** Python with FastAPI for high performance and easy LLM integration.
- **LLM:** Gemini 1.5 Flash. I chose Flash for its speed and bilingual capabilities, which are essential for a chat interface.
- **Data Strategy:** Local JSON and Markdown for the RAG knowledge base. This was chosen to demonstrate the concept without the complexity of a vector database for a ~30 product prototype, though it's easily scalable to Pinecone/FAISS.
- **Frontend:** Vanilla JS/CSS for maximum control over the "premium" feel and RTL support.

## Key Tradeoffs
- **LLM vs. Deterministic Search:** I used the LLM to search the catalog instead of a separate embedding model. While less scalable for millions of products, it allows for much better "reasoning" about why a product matches a milestone (e.g., matching "starting solids" to a "steamer" even if the keyword "solids" isn't in the product title).
- **Glassmorphism UI:** Prioritized aesthetics and modern feel over a generic Bootstrap look. This contributes to the "premium" brand identity Mumzworld aims for.
- **Mock Data:** To comply with the "no scraping" constraint, I generated a representative sample of data. This allows for a clean demo while proving the AI's ability to handle structured product attributes and reviews.

## What I'd build next
1.  **Multimodal Input:** Allow mothers to upload a photo of a rash or a diaper label for instant advice/reordering.
2.  **Voice Integration:** As suggested in the brief, voice memos are huge for busy moms.
3.  **Cart Integration:** Direct "Add to Cart" functionality from the chat cards.
4.  **Vector Search:** Implement a proper vector DB (like ChromaDB) to handle the full 250k+ product catalog of Mumzworld.
