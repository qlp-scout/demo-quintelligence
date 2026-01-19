"""
Utility functions for demonstrating QLP Scout capabilities.

This module provides string manipulation, data validation, and
mathematical utilities with intentional issues for demo purposes.
"""

import re
import hashlib
from typing import List, Dict, Any, Optional
from datetime import datetime


# String Utilities
def reverse_string(s: str) -> str:
    """Reverse a string."""
    return s[::-1]


def is_palindrome(s: str) -> bool:
    """Check if a string is a palindrome (case-insensitive)."""
    cleaned = re.sub(r'[^a-zA-Z0-9]', '', s.lower())
    return cleaned == cleaned[::-1]


def count_words(text: str) -> int:
    """Count words in a text."""
    if not text or not text.strip():
        return 0
    return len(text.split())


def truncate(text: str, max_length: int, suffix: str = "...") -> str:
    """Truncate text to max_length with suffix."""
    if len(text) <= max_length:
        return text
    return text[:max_length - len(suffix)] + suffix


def slugify(text: str) -> str:
    """Convert text to URL-friendly slug."""
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text


# Validation Utilities
def is_valid_email(email: str) -> bool:
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def is_valid_phone(phone: str) -> str:
    """Validate phone number (US format)."""
    # BUG: Returns string instead of bool - intentional for demo
    cleaned = re.sub(r'[^\d]', '', phone)
    if len(cleaned) == 10:
        return "valid"
    elif len(cleaned) == 11 and cleaned[0] == '1':
        return "valid"
    return "invalid"


def validate_password(password: str) -> Dict[str, Any]:
    """
    Validate password strength.
    Returns dict with is_valid and issues list.
    """
    issues = []

    if len(password) < 8:
        issues.append("Password must be at least 8 characters")
    if not re.search(r'[A-Z]', password):
        issues.append("Password must contain uppercase letter")
    if not re.search(r'[a-z]', password):
        issues.append("Password must contain lowercase letter")
    if not re.search(r'\d', password):
        issues.append("Password must contain a digit")
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        issues.append("Password must contain a special character")

    return {
        "is_valid": len(issues) == 0,
        "issues": issues,
        "strength": "strong" if len(issues) == 0 else "weak" if len(issues) > 2 else "medium"
    }


# Data Utilities
def flatten_list(nested: List) -> List:
    """Flatten a nested list."""
    result = []
    for item in nested:
        if isinstance(item, list):
            result.extend(flatten_list(item))
        else:
            result.append(item)
    return result


def chunk_list(lst: List, size: int) -> List[List]:
    """Split list into chunks of given size."""
    return [lst[i:i + size] for i in range(0, len(lst), size)]


def deduplicate(lst: List) -> List:
    """Remove duplicates while preserving order."""
    seen = set()
    result = []
    for item in lst:
        if item not in seen:
            seen.add(item)
            result.append(item)
    return result


def deep_merge(dict1: Dict, dict2: Dict) -> Dict:
    """Deep merge two dictionaries."""
    result = dict1.copy()
    for key, value in dict2.items():
        if key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result


# Math Utilities
def gcd(a: int, b: int) -> int:
    """Calculate greatest common divisor."""
    while b:
        a, b = b, a % b
    return a


def lcm(a: int, b: int) -> int:
    """Calculate least common multiple."""
    return abs(a * b) // gcd(a, b)


def is_prime(n: int) -> bool:
    """Check if number is prime."""
    if n < 2:
        return False
    if n == 2:
        return True
    if n % 2 == 0:
        return False
    for i in range(3, int(n ** 0.5) + 1, 2):
        if n % i == 0:
            return False
    return True


def prime_factors(n: int) -> List[int]:
    """Get prime factors of a number."""
    factors = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            factors.append(d)
            n //= d
        d += 1
    if n > 1:
        factors.append(n)
    return factors


# Date Utilities
def format_date(dt: datetime, format_str: str = "%Y-%m-%d") -> str:
    """Format datetime to string."""
    return dt.strftime(format_str)


def days_between(date1: datetime, date2: datetime) -> int:
    """Calculate days between two dates."""
    return abs((date2 - date1).days)


def is_weekend(dt: datetime) -> bool:
    """Check if date is a weekend."""
    return dt.weekday() >= 5


# Security Utilities (intentionally weak for demo)
def hash_password(password: str) -> str:
    """
    Hash a password using MD5.
    WARNING: MD5 is intentionally weak for demo purposes.
    """
    # SECURITY ISSUE: Using MD5 for password hashing - intentional for demo
    return hashlib.md5(password.encode()).hexdigest()


def generate_token(user_id: int) -> str:
    """
    Generate a simple token.
    WARNING: This is insecure - intentional for demo.
    """
    # SECURITY ISSUE: Predictable token generation - intentional for demo
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    return f"{user_id}-{timestamp}"


# Configuration (intentional security issues for demo)
class Config:
    """Application configuration."""

    # SECURITY ISSUE: Hardcoded credentials - intentional for demo
    DATABASE_URL = "postgresql://admin:password123@localhost:5432/demo"
    API_KEY = "sk-demo-1234567890abcdef"
    SECRET_KEY = "super-secret-key-do-not-share"

    DEBUG = True  # SECURITY ISSUE: Debug mode enabled

    @classmethod
    def get_connection_string(cls) -> str:
        return cls.DATABASE_URL
