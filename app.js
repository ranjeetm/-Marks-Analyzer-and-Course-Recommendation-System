// Import necessary modules
const mysql = require('mysql2');
const express = require('express');
const session = require('express-session');
const path = require('path');

// Create a MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '9730633221',
    database: 'new_student_data' // Updated database name
});

// Create an Express app
const app = express();

// Set up session middleware
app.use(session({
    secret: 'secret',
    resave: true,
    saveUninitialized: true
}));

// Set up body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Serve login page on root route
app.get('/', function (request, response) {
    response.sendFile(path.join(__dirname, '/views/login.html'));
});

// Handle authentication post request
app.post('/auth', function (request, response) {
    const username = request.body.username;
    const password = request.body.password;

    if (username && password) {
        connection.query('SELECT * FROM Student WHERE username = ? AND password = ?', [username, password], function (error, results, fields) {
            if (error) throw error;

            if (results.length > 0) {
                const user = results[0];
                request.session.loggedin = true;
                request.session.username = username;
                response.redirect('/welcome');
            } else {
                response.send('Incorrect Username and/or Password!');
            }

            response.end();
        });
    } else {
        response.send('Please enter Username and Password!');
        response.end();
    }
});
// Serve user info page for authenticated users
app.get('/user-info', function (request, response) {
    if (request.session.loggedin) {
        const username = request.session.username;
        connection.query('SELECT * FROM Student WHERE username = ?', [username], function (error, results, fields) {
            if (error) throw error;

            if (results.length > 0) {
                const user = results[0];
                const userInfoMessage = generateUserInfoMessage(user);
                response.send(userInfoMessage);
            } else {
                response.send('User not found.');
            }

            response.end();
        });
    } else {
        response.redirect('/');
    }
});

// Function to generate the user info message
function generateUserInfoMessage(user) {
    let userInfoMessage = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, minimum-scale=1">
            <title>User Info Page</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            <div class="overlay"></div>
            <div class="welcome-container">
                <nav>
                    <ul>
                        <li><a href="/welcome">Home</a></li>
                        <li><a href="/user-info">User Info</a></li>
                        <li><a href="/ise-marks">ISE Marks</a></li>
                    </ul>
                </nav>
                <h2>User Info</h2>
                <p>Student ID: ${user.student_id}</p>
                <p>First Name: ${user.first_name}</p>
                <p>Last Name: ${user.last_name}</p>
                <p>Email: ${user.email}</p>
                <p>Username: ${user.username}</p>
                <a class="logout-button" href="/logout">Logout</a>
            </div>
        </body>
        </html>
    `;

    return userInfoMessage;
}

// Serve ISE marks page for authenticated users
app.get('/ise-marks', function (request, response) {
    if (request.session.loggedin) {
        const username = request.session.username;
        connection.query('SELECT ise_software_engineering, ise_linear_algebra, ise_object_oriented_programming, ise_data_structure, ise_dms FROM Student WHERE username = ?', [username], function (error, results, fields) {
            if (error) throw error;

            if (results.length > 0) {
                const iseMarks = results[0];
                const iseMarksMessage = generateISEMarksMessage(iseMarks);
                response.send(iseMarksMessage);
            } else {
                response.send('User not found.');
            }

            response.end();
        });
    } else {
        response.redirect('/');
    }
});

// Function to generate the ISE marks message
function generateISEMarksMessage(iseMarks) {
    let iseMarksMessage = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, minimum-scale=1">
            <title>ISE Marks Page</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            <div class="overlay"></div>
            <div class="welcome-container">
                <nav>
                    <ul>
                        <li><a href="/welcome">Home</a></li>
                        <li><a href="/user-info">User Info</a></li>
                        <li><a href="/ise-marks">ISE Marks</a></li>
                    </ul>
                </nav>
                <h2>ISE Marks</h2>
                <p>Software Engineering: ${iseMarks.ise_software_engineering}</p>
                <p>Linear Algebra: ${iseMarks.ise_linear_algebra}</p>
                <p>Object Oriented Programming: ${iseMarks.ise_object_oriented_programming}</p>
                <p>Data Structure: ${iseMarks.ise_data_structure}</p>
                <p>DMS: ${iseMarks.ise_dms}</p>
                <a class="logout-button" href="/logout">Logout</a>
            </div>
        </body>
        </html>
    `;

    return iseMarksMessage;
}

// Serve welcome page for authenticated users
app.get('/welcome', function (request, response) {
    if (request.session.loggedin) {
        const username = request.session.username;
        connection.query('SELECT * FROM Student WHERE username = ?', [username], function (error, results, fields) {
            if (error) throw error;

            if (results.length > 0) {
                const user = results[0];
                const welcomeMessage = generateWelcomeMessage(user);
                response.send(welcomeMessage);
            } else {
                response.send('User not found.');
            }

            response.end();
        });
    } else {
        response.redirect('/');
    }
});

// Handle logout request
app.get('/logout', function (request, response) {
    request.session.loggedin = false;
    request.session.username = null;
    response.redirect('/');
});

// Start the server on port 3000
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});

// Function to generate the welcome message
function generateWelcomeMessage(user) {
    let welcomeMessage = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, minimum-scale=1">
            <title>Welcome Page</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            <div class="overlay"></div>
            <div class="welcome-container">
                <nav>
                    <ul>
                        <li><a href="/welcome">Home</a></li>
                        <li><a href="/user-info">User Info</a></li>
                        <li><a href="/ise-marks">ISE Marks</a></li>
                    </ul>
                </nav>
                <h2>Welcome, ${user.first_name} ${user.last_name}!</h2>
    `;


    // Display marks for each subject
    const subjects = [
        { name: 'Software Engineering', code: 'software_engineering', courseraLink: 'https://www.coursera.org/courses?query=software%20engineering' },
        { name: 'Linear Algebra', code: 'linear_algebra', courseraLink: 'https://www.coursera.org/courses?query=linear%20algebra' },
        { name: 'Object Oriented Programming', code: 'object_oriented_programming', courseraLink: 'https://www.coursera.org/specializations/object-oriented-programming' },
        { name: 'Data Structure', code: 'data_structure', courseraLink: 'https://www.coursera.org/courses?query=data%20structure' },
        { name: 'DMS', code: 'dms', courseraLink: 'https://www.coursera.org/specializations/discrete-mathematics' }
    ];

    for (const subject of subjects) {
        const subjectName = subject.name;
        const subjectCode = subject.code;
        const subjectMarks = user[subjectCode];

        welcomeMessage += `<div class="subject-marks">${subjectName}: ${subjectMarks}</div>`;

        // Check if marks are less than 55 before recommending videos
        if (subjectMarks < 55) {
            // Provide YouTube link
            welcomeMessage += `<a class="subject-link" href="https://www.youtube.com/results?search_query=${subjectName.replace(' ', '+')}+tutorial" target="_blank">Watch Videos on YouTube</a>`;
        }

        // Check if marks are below 50 to provide Coursera links
        if (subjectMarks < 50) {
            // Add Coursera link
            welcomeMessage += `<a class="subject-link" href="${subject.courseraLink}" target="_blank">Explore Coursera for ${subjectName}</a>`;
        }

        welcomeMessage += '<br>';
    }

    welcomeMessage += `<a href="/logout">Logout</a></div></body></html>`;
    return welcomeMessage;
}
