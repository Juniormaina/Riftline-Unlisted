#!/usr/bin/env python3
"""
KHC-DE Scoring Calculator
Computes Hidden Champion score (0-100) based on evidence inputs
"""

def calculate_longevity_score(years: int) -> int:
    """Longevity score: 0-5 years → 5, 5-10 → 10, 10-20 → 15, 20+ → 20"""
    if years >= 20:
        return 20
    elif years >= 10:
        return 15
    elif years >= 5:
        return 10
    else:
        return 5

def calculate_trust_score(reviews_rating: float = None, reviews_count: int = 0, institutional_refs: int = 0) -> int:
    """Customer trust score based on reviews and institutional references"""
    score = 0
    if reviews_count >= 50 and reviews_rating >= 4.0:
        score += 10
    elif reviews_count >= 20 and reviews_rating >= 4.0:
        score += 6
    elif reviews_count >= 10:
        score += 4
    elif reviews_count > 0:
        score += 2
    
    # Institutional references boost
    score += min(institutional_refs * 2, 10)
    
    return min(score, 20)

def calculate_operations_score(branches: int, warehouses: int, distribution_coverage: str = "local") -> int:
    """Operational footprint score"""
    score = 0
    score += min(branches * 4, 12)  # up to 3 branches for max points
    score += min(warehouses * 2, 4)  # warehouse facilities
    
    if distribution_coverage == "national":
        score += 4
    elif distribution_coverage == "regional":
        score += 2
    
    return min(score, 20)

def calculate_growth_score(new_locations: int, hiring_visible: bool, exports: bool, new_products: int) -> int:
    """Growth signals score"""
    score = 0
    score += new_locations * 4
    if hiring_visible:
        score += 6
    if exports:
        score += 6
    score += min(new_products * 2, 4)
    
    return min(score, 20)

def calculate_visibility_score(vc_funded: bool, accelerator_alumni: bool, media_featured: bool, 
                             linkedin_heavy: bool, is_startup: bool) -> int:
    """Ecosystem invisibility score (lower visibility = higher score)"""
    if vc_funded or accelerator_alumni or is_startup:
        return 0
    
    score = 20
    if media_featured:
        score -= 10
    if linkedin_heavy:
        score -= 10
    if vc_funded:
        score -= 20
    
    return max(0, score)

def calculate_hidden_champion_score(
    years_operating: int,
    reviews_rating: float = None,
    reviews_count: int = 0,
    institutional_refs: int = 0,
    branches: int = 0,
    warehouses: int = 0,
    distribution_coverage: str = "local",
    new_locations: int = 0,
    hiring_visible: bool = False,
    exports: bool = False,
    new_products: int = 0,
    vc_funded: bool = False,
    accelerator_alumni: bool = False,
    media_featured: bool = False,
    linkedin_heavy: bool = False,
    is_startup: bool = False
) -> dict:
    """Calculate total Hidden Champion score and breakdown"""
    longevity = calculate_longevity_score(years_operating)
    trust = calculate_trust_score(reviews_rating, reviews_count, institutional_refs)
    operations = calculate_operations_score(branches, warehouses, distribution_coverage)
    growth = calculate_growth_score(new_locations, hiring_visible, exports, new_products)
    visibility = calculate_visibility_score(vc_funded, accelerator_alumni, media_featured, linkedin_heavy, is_startup)
    
    total = longevity + trust + operations + growth + visibility
    
    return {
        "longevity_score": longevity,
        "trust_score": trust,
        "operations_score": operations,
        "growth_score": growth,
        "invisibility_score": visibility,
        "total_score": total,
        "classification": (
            "Exceptional" if total >= 90 else
            "Hidden Champion" if total >= 80 else
            "Emerging Champion" if total >= 70 else
            "Watchlist" if total >= 60 else
            "Reject"
        )
    }

if __name__ == "__main__":
    # Example usage
    result = calculate_hidden_champion_score(
        years_operating=15,
        reviews_rating=4.3,
        reviews_count=45,
        institutional_refs=3,
        branches=2,
        warehouses=1,
        distribution_coverage="national",
        new_locations=1,
        hiring_visible=True,
        exports=True,
        new_products=2
    )
    print(f"Hidden Champion Score: {result['total_score']}/100 - {result['classification']}")