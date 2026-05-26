# She Can Foundation – Contact & Internship Registration Portal
A modern, highly responsive, and professional full-stack web application designed for the She Can Foundation Internship Task. This project features a beautiful glassmorphic frontend, robust server-side validation, dark/light mode toggle support, and an administrator panel with debounced search functionality.
---
## 🚀 Key Features
### Frontend (User Interface)
* **Glassmorphic Aesthetic**: Modern interface built using vanilla CSS variables, featuring dynamic gradients and frosted glass panels (`backdrop-filter`).
* **Micro-animations**: Smooth hover transitions, scale effects on buttons, and floating label fields.
* **Persistent Dark/Light Mode**: Seamless theme switching with user preference saved in the browser's local storage.
* **Real-time Live Validation**: Dynamic input checking that guides users and flags formatting errors before submission.
* **Dynamic Toasts & Loaders**: Loading spinner overlay on the submit button during submission and clean sliding toast notifications.
### Backend (Logic & Database)
* **Flask Server**: Structured Python routing mapping frontend views to backend resources.
* **SQLite Storage**: Local database backend logging all registrations (with automatic schema migration checks).
* **Strict Server-Side Validation**: Ensures data integrity with RFC-compliant email verification and formatted phone checks.
* **Admin Dashboard**: Secure panel to inspect internship entries, complete with application counters.
* **Debounced Live Search API**: Dynamic AJAX queries that filter database records instantaneously as you type, built with a 300ms input debounce to prevent database query spam.
* **XSS Sanitization**: Secure HTML character escaping to block script injections.
---
## 🛠️ Technology Stack
* **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+)
* **Backend**: Python Flask
* **Database**: SQLite3
* **Production Server**: Gunicorn
---
## 📂 Project Structure
```text
she-can-portal/
├── app.py                # Flask Backend (routing, database connection, API endpoints)
├── database.db           # SQLite database (auto-generated)
├── requirements.txt      # Python dependencies
├── .env                  # Environment configurations (Port, DB paths, secret keys)
├── .gitignore            # Version control exclusions (ignores local database & .env)
├── templates/
│   ├── index.html        # Registration homepage template
│   └── admin.html        # Admin database dashboard template
└── static/
    ├── style.css         # Styling system, responsive grid layout, and themes
    └── script.js         # Frontend validation, theme engine, and AJAX debounced search
⚙️ Local Installation & Setup
Clone the repository:

bash


git clone https://github.com/Rajsinha7/She-Can-Foundation-Portal.git
cd She-Can-Foundation-Portal
Set up a virtual environment (optional but recommended):

bash


python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
Install dependencies:

bash


pip install -r requirements.txt
Create a local environment file: Create a .env file in the root directory:

env


SECRET_KEY=she_can_foundation_super_secret_key_1337
DATABASE_PATH=database.db
PORT=5000
Run the application:

bash


python app.py
Open in browser:

Portal Homepage: http://127.0.0.1:5000
Admin Dashboard: http://127.0.0.1:5000/admin
☁️ Deployment (e.g., Render)
To deploy to a platform like Render:

Link your GitHub repository.
Select Python runtime.
Use Build Command: pip install -r requirements.txt
Use Start Command: gunicorn app:app
Under environment settings, add a persistent volume if using SQLite, or link to an external PostgreSQL database.
