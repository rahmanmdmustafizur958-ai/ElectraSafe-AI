"""RAG Engine for ElectraSafe AI — fuzzy matching + TF-IDF search over the Excel database."""

import re
import math
from collections import Counter
from pathlib import Path
import pandas as pd
from rapidfuzz import fuzz, process


class RAGEngine:
    """Retrieval-Augmented Generation engine using fuzzy matching and TF-IDF."""

    def __init__(self, db_path: str | None = None):
        if db_path is None:
            db_path = str(Path(__file__).parent.parent / "Smart_Electrical_Fault_Detector_RAG_Database.xlsx")
        self.db_path = db_path
        self.df: pd.DataFrame = pd.DataFrame()
        self.idf: dict[str, float] = {}
        self.doc_vectors: list[Counter] = []
        self._load()

    # ── Loading & Indexing ──────────────────────────────────────────────

    def _load(self):
        """Load the Excel database and build the search index."""
        self.df = pd.read_excel(self.db_path, engine="openpyxl")
        self.df.columns = [c.strip() for c in self.df.columns]
        # Build TF-IDF index on symptom column
        corpus = self.df["Symptom/Fault Description"].fillna("").str.lower().tolist()
        self.doc_vectors = [self._tokenize(doc) for doc in corpus]
        # Compute IDF
        n = len(corpus)
        all_tokens: set[str] = set()
        for dv in self.doc_vectors:
            all_tokens.update(dv.keys())
        self.idf = {}
        for token in all_tokens:
            doc_freq = sum(1 for dv in self.doc_vectors if token in dv)
            self.idf[token] = math.log((n + 1) / (doc_freq + 1)) + 1

    @staticmethod
    def _tokenize(text: str) -> Counter:
        """Tokenize and count terms in text."""
        tokens = re.findall(r"[a-z]+", text.lower())
        return Counter(tokens)

    # ── Search ──────────────────────────────────────────────────────────

    def search(self, brand: str, symptom: str, model: str | None = None, top_k: int = 3) -> list[dict]:
        """Search for matching faults by brand and symptom description."""
        # Filter by brand
        mask = self.df["Brand"].str.lower() == brand.strip().lower()
        if model and model.strip():
            model_mask = self.df["Model Name"].str.lower().str.contains(model.strip().lower(), na=False)
            if model_mask.any():
                mask = mask & model_mask

        filtered = self.df[mask]
        if filtered.empty:
            return []

        # Score each row
        query_tokens = self._tokenize(symptom)
        results = []
        for idx in filtered.index:
            row = self.df.iloc[idx]
            symptom_text = str(row.get("Symptom/Fault Description", ""))

            # Fuzzy match score (0-100)
            fuzzy_score = fuzz.token_sort_ratio(symptom.lower(), symptom_text.lower())

            # TF-IDF cosine similarity
            tfidf_score = self._cosine_sim(query_tokens, self.doc_vectors[idx])

            # Combined score (weighted)
            combined = (fuzzy_score * 0.6) + (tfidf_score * 100 * 0.4)

            results.append({
                "id": int(row.get("ID", 0)),
                "brand": str(row.get("Brand", "")),
                "model": str(row.get("Model Name", "")),
                "category": str(row.get("Category", "")),
                "symptom": symptom_text,
                "component": str(row.get("Internal Component", "")),
                "solution": str(row.get("Actionable Solution", "")),
                "safety_level": str(row.get("Safety Level", "")),
                "confidence": str(row.get("Confidence Score", "")),
                "match_score": round(combined, 1),
            })

        # Sort by combined score descending, take top_k unique faults
        results.sort(key=lambda x: x["match_score"], reverse=True)

        # Deduplicate by symptom
        seen = set()
        unique = []
        for r in results:
            if r["symptom"] not in seen:
                seen.add(r["symptom"])
                unique.append(r)
            if len(unique) >= top_k:
                break

        return unique

    def _cosine_sim(self, query: Counter, doc: Counter) -> float:
        """Compute TF-IDF weighted cosine similarity."""
        if not query or not doc:
            return 0.0
        # TF-IDF vectors
        terms = set(query.keys()) | set(doc.keys())
        q_vec = {t: query.get(t, 0) * self.idf.get(t, 1) for t in terms}
        d_vec = {t: doc.get(t, 0) * self.idf.get(t, 1) for t in terms}

        dot = sum(q_vec[t] * d_vec[t] for t in terms)
        mag_q = math.sqrt(sum(v ** 2 for v in q_vec.values()))
        mag_d = math.sqrt(sum(v ** 2 for v in d_vec.values()))

        if mag_q == 0 or mag_d == 0:
            return 0.0
        return dot / (mag_q * mag_d)

    # ── Metadata ────────────────────────────────────────────────────────

    def get_brands(self) -> list[str]:
        """Return sorted list of unique brands."""
        return sorted(self.df["Brand"].dropna().unique().tolist())

    def get_models(self, brand: str) -> list[str]:
        """Return model names for a given brand."""
        mask = self.df["Brand"].str.lower() == brand.strip().lower()
        return sorted(self.df[mask]["Model Name"].dropna().unique().tolist())

    def get_categories(self) -> list[str]:
        """Return sorted list of unique categories."""
        return sorted(self.df["Category"].dropna().unique().tolist())

    def get_stats(self) -> dict:
        """Return database statistics."""
        return {
            "total_entries": len(self.df),
            "brands": len(self.df["Brand"].unique()),
            "categories": len(self.df["Category"].unique()),
            "models": len(self.df["Model Name"].unique()),
            "high_risk_entries": len(self.df[self.df["Safety Level"] == "High Risk"]),
        }
