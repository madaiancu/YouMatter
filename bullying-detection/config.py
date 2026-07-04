"""
Configuration for Bullying Detection System
"""

import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
MODELS_DIR = os.path.join(BASE_DIR, 'models')
RAW_DATA_DIR = os.path.join(BASE_DIR, '..', 'ai-training', 'datasets')

DATASET_PATH = os.path.join(DATA_DIR, 'data.csv')

BULLYING_TYPES = [
    'verbal',
    'cyber',
    'amenintare',
    'santaj',
    'discriminare',
    'excludere',
    'doxxing',
    'sexual'
]

SEVERITY_LEVELS = ['scăzută', 'medie', 'ridicată']

RANDOM_SEED = 42
TEST_SIZE = 0.2

TESSERACT_LANG = 'ron'

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)
