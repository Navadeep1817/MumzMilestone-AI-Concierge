import os
import json
import logging
import warnings
warnings.filterwarnings("ignore", category=FutureWarning)
import google.generativeai as genai
from typing import List, Dict, Optional
from pydantic import BaseModel
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

class Product(BaseModel):
    id: str
    name_en: str
    name_ar: str
    category: str
    price: float
    currency: str
    image: Optional[str] = None
    description_en: str
    description_ar: str
    reviews_summary_en: str
    reviews_summary_ar: str
    link: Optional[str] = None

class MilestoneResponse(BaseModel):
    advice_en: str
    advice_ar: str
    recommendations: List[Product]
    search_query_used: str

class MumzEngine:
    def __init__(self, products_path: str, kb_path: str):
        try:
            with open(products_path, 'r', encoding='utf-8') as f:
                self.products = json.load(f)
            with open(kb_path, 'r', encoding='utf-8') as f:
                self.kb_content = f.read()
        except FileNotFoundError as e:
            logger.error(f"Required file not found: {e}")
            raise

        # Initialize LLM
        api_key = os.environ.get("GOOGLE_API_KEY")
        if not api_key or api_key == "YOUR_API_KEY" or api_key == "YOUR_GEMINI_API_KEY_HERE":
            logger.error("GOOGLE_API_KEY is missing or invalid in .env file.")
            raise ValueError("Invalid GOOGLE_API_KEY. Please check your .env file.")

        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-flash-latest')
        logger.info("MumzEngine initialized successfully.")

    def get_response(self, user_query: str, intent: str = "concierge") -> MilestoneResponse:
        # Specialized Prompts based on Intent
        intent_prompts = {
            "concierge": "You are a premium parenting concierge. Provide expert advice and product recommendations.",
            "gift_finder": "You are an expert gift finder. Given a budget and age, return a curated shortlist of gifts with thoughtful reasoning.",
            "health_triage": "You are a pediatric symptom triage assistant. Provide gentle guidance but ALWAYS emphasize when to see a doctor for serious symptoms. Safety is #1.",
            "pregnancy_timeline": "You are a pregnancy guide. Based on a due date or current week, provide a week-by-week content and product recommendation timeline."
        }
        
        # System prompt for the agent
        system_prompt = f"""
        {intent_prompts.get(intent, intent_prompts['concierge'])}
        
        TONE & STYLE:
        - Empathetic but professional (Expert Parent/Pediatrician vibe).
        - Use clear, actionable bullet points for advice.
        - Prioritize baby safety and maternal well-being.
        - Ensure advice is practical and easy for mothers to follow.

        KNOWLEDGE BASE:
        {self.kb_content}

        PRODUCT CATALOG:
        {json.dumps(self.products, indent=2)}

        INSTRUCTIONS:
        1. Always provide the response in BOTH English and Arabic.
        2. Provide expert advice grounded in the KNOWLEDGE BASE.
        3. Search the PRODUCT CATALOG for the most relevant products (up to 3).
        4. **STRICT RULE**: Only recommend products that exist in the PRODUCT CATALOG. Do NOT make up products or links.
        5. Return the response as a JSON object with both `advice_en` and `advice_ar`.
        6. For each recommendation, provide `name_en`, `name_ar`, `description_en`, `description_ar`, `reviews_summary_en`, and `reviews_summary_ar`.
        7. Output MUST be valid JSON matching the schema:
        {{
            "advice_en": "your expert advice in English",
            "advice_ar": "your expert advice in Arabic",
            "recommendations": [
                {{
                    "id": "p1",
                    "name_en": "Product Name",
                    "name_ar": "اسم المنتج",
                    "category": "Category",
                    "price": 123.0,
                    "currency": "AED",
                    "image": "assets/p1.png",
                    "link": "https://www.mumzworld.com/...",
                    "description_en": "Description in English",
                    "description_ar": "الوصف باللغة العربية",
                    "reviews_summary_en": "Mums' Verdict in English",
                    "reviews_summary_ar": "حكم الأمهات باللغة العربية"
                }}
            ],
            "search_query_used": "the keywords you used"
        }}
        """

        response = self.model.generate_content([system_prompt, user_query])
        
        # Extract and parse JSON
        try:
            content = response.text
            # Simple JSON extraction in case there's markdown wrapping
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```")[1].split("```")[0]
            
            data = json.loads(content.strip())
            return MilestoneResponse(**data)
        except Exception as e:
            logger.error(f"Error getting/parsing LLM response: {e}")
            return MilestoneResponse(
                advice_en="I apologize, but I encountered an error processing your request.",
                advice_ar="أعتذر، ولكن واجهت خطأ أثناء معالجة طلبك.",
                recommendations=[],
                search_query_used=""
            )

if __name__ == "__main__":
    # Test
    engine = MumzEngine("data/products.json", "data/parenting_kb.md")
    res = engine.get_response("My baby is starting to walk, what should I do?")
    print(res.json(indent=2))
