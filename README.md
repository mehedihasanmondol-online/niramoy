# Niramoy - Digital Healthcare Management System

Niramoy is a comprehensive web-based Hospital and Clinic Management System designed to streamline healthcare operations. It features a robust Point of Sale (POS), patient management, appointment scheduling, and offline-capable Progressive Web App (PWA) functionality.

## 🚀 Key Features

- **Progressive Web App (PWA)**: Fully offline-capable with Service Worker support, allowing access to core features even without an internet connection.
- **Point of Sale (POS)**: Integrated POS system with receipt printing capabilities (`escpos-php`) and barcode generation.
- **Patient & Appointment Management**: manage patient records, doctor schedules, and appointments.
- **Communication Hub**: Built-in support for calls and meetings (`call.html`, `meeting.html`), facilitating telemedicine or internal communication.
- **Reporting & Analytics**: Export reports to Excel (`simplexlsx`) and generate detailed insights.
- **Localization**: Includes specialized features like Bengali number-to-word conversion (`BanglaNumberToWord.php`).
- **Role-Based Access Control**: Secure login and session management for different user roles (Admins, Doctors, Staff).
- **Responsive Design**: Built with **UIkit** and **Altair Admin** theme for a seamless experience across desktop and mobile devices.

## 🛠️ Technology Stack

### Backend
- **Language**: PHP (Custom Framework)
- **Database**: MySQL (referenced in `installer`)
- **Core Logic**: Monolithic handlers (`common.php`, `retrieve.php`, `modify.php`) for centralized business logic.
- **Dependencies**:
  - `rakit/validation`: Data validation
  - `mustache/mustache`: Logic-less templates
  - `mike42/escpos-php`: POS Receipt Printing
  - `shuchkin/simplexlsx`: Excel Spreadsheet generation
  - `picqer/php-barcode-generator`: Barcode creation
  - `sendgrid/sendgrid`: Email delivery

### Frontend
- **Framework**: AngularJS (v1.x)
- **UI Library**: UIkit (Almost Flat theme)
- **Template**: Altair Admin
- **Styling**: Custom CSS with compressed assets support.
- **Scripting**: jQuery, Handlebars.js

## 📂 Project Structure

- **`index.php`**: Application entry point.
- **`define.php`**: Global constants and configuration.
- **`controllers/`**: Backend logic and API handlers.
  - `handler/`: Core business logic classes (`common`, `retrieve`, `passed`).
  - `packages/`: Composer dependencies.
  - `installer/`: Database setup and installation scripts.
- **`templates/`**: Frontend views and AngularJS templates.
  - `app/`: Main application SPA views (`pages`, `body-parts`).
- **`static/`**: Public assets (CSS, JS, Images, Fonts).
- **`sw.js`**: Service Worker for PWA offline support.

## ⚙️ Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/yourusername/niramoy.git
    cd niramoy
    ```

2.  **Install Dependencies**
    Navigate to the packages directory and run composer install:
    ```bash
    cd controllers/packages
    composer install
    ```

3.  **Database Configuration**
    - The application includes an automated installer.
    - Access the application via your browser. If not configured, it will redirect to the `/install` page.
    - Provide your Database Host, Name, User, and Password to complete the setup.

4.  **Server Setup**
    - Ensure your web server (Apache/Nginx) is configured to serve the project root.
    - `.htaccess` is included for URL routing.

## 📱 Offline Usage
 The application registers a Service Worker (`sw.js`) that caches essential assets and pages, enabling functional usage during network interruptions.

## 🤝 Contribution
Contributions are welcome! Please follow standard pull request workflows.