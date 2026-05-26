import os
import re
import sqlite3
from datetime import datetime
from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv

# Load environment variables from .env file if it exists
load_dotenv()

app = Flask(__name__)

# Configure application
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'she_can_foundation_super_secret_key_1337')
DATABASE_PATH = os.environ.get('DATABASE_PATH', 'database.db')

def get_db_connection():
    """Establish a connection to the SQLite database with row factory enabled."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize the SQLite database and create the submissions table if it doesn't exist."""
    print(f"Initializing database at: {os.path.abspath(DATABASE_PATH)}")
    with get_db_connection() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                message TEXT NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()
    print("Database initialized successfully.")

# Validate database on startup
init_db()

# --- VALIDATION HELPERS ---

def validate_email(email):
    """Validate email address format using standard RFC 5322 regex."""
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(email_regex, email))

def validate_phone(phone):
    """Validate phone numbers to ensure they consist of digits, spaces, hyphens, and optional leading +."""
    phone_regex = r'^\+?[\d\s\-()]{7,25}$'
    # Check that there are at least 7 digits in the string
    digit_count = sum(c.isdigit() for c in phone)
    return bool(re.match(phone_regex, phone)) and digit_count >= 7

# --- VIEW ROUTES ---

@app.route('/')
def index():
    """Render the registration and contact landing page."""
    return render_template('index.html')

@app.route('/admin')
def admin():
    """Render the admin dashboard panel."""
    return render_template('admin.html')

# --- API ENDPOINTS ---

@app.route('/api/register', methods=['POST'])
def register():
    """
    Handle form registrations.
    Expects JSON payload with keys: fullName, email, phone, message.
    """
    # Accept JSON payload
    data = request.get_json() or {}
    
    full_name = data.get('fullName', '').strip()
    email = data.get('email', '').strip()
    phone = data.get('phone', '').strip()
    message = data.get('message', '').strip()
    
    # Server-side validation checks
    errors = {}
    
    if not full_name:
        errors['fullName'] = 'Full name is required.'
    elif len(full_name) < 2 or len(full_name) > 100:
        errors['fullName'] = 'Full name must be between 2 and 100 characters.'
        
    if not email:
        errors['email'] = 'Email address is required.'
    elif not validate_email(email):
        errors['email'] = 'Please enter a valid email address.'
        
    if not phone:
        errors['phone'] = 'Phone number is required.'
    elif not validate_phone(phone):
        errors['phone'] = 'Please enter a valid phone number (7-25 characters, spaces/dashes/parentheses allowed).'
        
    if not message:
        errors['message'] = 'Message content is required.'
    elif len(message) < 10 or len(message) > 1000:
        errors['message'] = 'Message must be between 10 and 1000 characters.'
        
    if errors:
        return jsonify({
            'success': False,
            'message': 'Validation failed. Please correct the highlighted errors.',
            'errors': errors
        }), 400

    try:
        # Insert into database
        with get_db_connection() as conn:
            conn.execute(
                'INSERT INTO submissions (full_name, email, phone, message) VALUES (?, ?, ?, ?)',
                (full_name, email, phone, message)
            )
            conn.commit()
            
        return jsonify({
            'success': True,
            'message': 'Form Submitted Successfully! We will get in touch with you soon.'
        }), 201
        
    except sqlite3.Error as e:
        print(f"Database error during insert: {e}")
        return jsonify({
            'success': False,
            'message': 'An error occurred while saving your details. Please try again later.'
        }), 500

@app.route('/api/submissions', methods=['GET'])
def get_submissions():
    """
    Fetch all submissions with optional search query parameter.
    Filters by full_name, email, phone, or message contents.
    """
    search_query = request.args.get('search', '').strip()
    
    try:
        with get_db_connection() as conn:
            if search_query:
                # Add wildcard characters to search query for partial matches
                like_pattern = f"%{search_query}%"
                cursor = conn.execute(
                    '''
                    SELECT id, full_name, email, phone, message, timestamp 
                    FROM submissions 
                    WHERE full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR message LIKE ?
                    ORDER BY timestamp DESC
                    ''',
                    (like_pattern, like_pattern, like_pattern, like_pattern)
                )
            else:
                cursor = conn.execute(
                    'SELECT id, full_name, email, phone, message, timestamp FROM submissions ORDER BY timestamp DESC'
                )
            
            rows = cursor.fetchall()
            
            submissions_list = []
            for row in rows:
                submissions_list.append({
                    'id': row['id'],
                    'fullName': row['full_name'],
                    'email': row['email'],
                    'phone': row['phone'],
                    'message': row['message'],
                    'timestamp': row['timestamp']
                })
                
            return jsonify({
                'success': True,
                'count': len(submissions_list),
                'submissions': submissions_list
            }), 200
            
    except sqlite3.Error as e:
        print(f"Database error during fetch: {e}")
        return jsonify({
            'success': False,
            'message': 'An error occurred while fetching submission entries.'
        }), 500

if __name__ == '__main__':
    # Start the development server
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
