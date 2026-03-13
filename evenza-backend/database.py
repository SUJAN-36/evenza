import sqlite3

DB_PATH = "evenza.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # lets us access columns by name
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Events table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            location TEXT NOT NULL,
            venue TEXT NOT NULL,
            price REAL DEFAULT 0,
            description TEXT,
            seats INTEGER DEFAULT 100,
            has_seats INTEGER DEFAULT 1,
            image_url TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Migrate: add image_url if it doesn't exist yet
    try:
        cursor.execute("ALTER TABLE events ADD COLUMN image_url TEXT DEFAULT ''")
        conn.commit()
    except:
        pass  # Column already exists, that's fine

    # Migrate: add seat layout columns
    try:
        cursor.execute("ALTER TABLE events ADD COLUMN seat_rows INTEGER DEFAULT 8")
        cursor.execute("ALTER TABLE events ADD COLUMN seat_cols INTEGER DEFAULT 10")
        cursor.execute("ALTER TABLE events ADD COLUMN booked_count INTEGER DEFAULT 0")
        conn.commit()
    except:
        pass

    try:
        cursor.execute("ALTER TABLE events ADD COLUMN available_seats INTEGER DEFAULT 0")
        conn.commit()
    except:
        pass

    # Saved events table
        try:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS saved_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    event_id INTEGER NOT NULL,
                    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(user_id, event_id),
                    FOREIGN KEY (user_id) REFERENCES users(id),
                    FOREIGN KEY (event_id) REFERENCES events(id)
                )
            """)
            conn.commit()
        except:
            pass

    # Bookings table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_ref TEXT UNIQUE NOT NULL,
            user_id INTEGER NOT NULL,
            event_id INTEGER NOT NULL,
            seats TEXT,
            quantity INTEGER DEFAULT 1,
            total_amount REAL DEFAULT 0,
            payment_method TEXT NOT NULL,
            status TEXT DEFAULT 'confirmed',
            booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (event_id) REFERENCES events(id)
        )
    """)

    # Seed some events if table is empty
    cursor.execute("SELECT COUNT(*) FROM events")
    if cursor.fetchone()[0] == 0:
        events = [
            ("Coldplay World Tour", "concert", "Mar 15, 2026", "7:00 PM", "Mumbai, IN", "DY Patil Stadium", 2999, "Experience the magic of Coldplay live!", 120, 1),
            ("IPL Opening Match", "sports", "Mar 22, 2026", "3:30 PM", "Bengaluru, IN", "M. Chinnaswamy Stadium", 1499, "The most anticipated cricket tournament is back!", 340, 1),
            ("React Summit 2026", "online", "Apr 5, 2026", "10:00 AM", "Online", "Virtual", 0, "Join thousands of developers worldwide.", 9999, 0),
            ("EDM Night Bangalore", "concert", "Mar 28, 2026", "9:00 PM", "Bengaluru, IN", "Palace Grounds", 1299, "A massive EDM night featuring top DJs.", 55, 1),
            ("Chess Championship", "sports", "Apr 10, 2026", "11:00 AM", "Chennai, IN", "Chennai Trade Centre", 499, "Watch the finest chess minds compete.", 200, 1),
            ("Stand-up Comedy Night", "others", "Mar 20, 2026", "8:00 PM", "Hyderabad, IN", "Shilpakala Vedika", 799, "A hilarious evening with top comedians.", 80, 1),
            ("Web3 & AI Summit", "online", "Apr 18, 2026", "9:00 AM", "Online", "Virtual", 0, "Explore AI and Web3 with industry leaders.", 9999, 0),
            ("Kabaddi Pro League", "sports", "Apr 2, 2026", "6:00 PM", "Pune, IN", "Shree Shiv Chhatrapati Sports Complex", 699, "Watch the best kabaddi players compete.", 150, 1),
            ("Art & Culture Fest", "others", "Apr 25, 2026", "10:00 AM", "Delhi, IN", "Pragati Maidan", 399, "A vibrant celebration of Indian art and culture.", 500, 0),
        ]
        cursor.executemany("""
            INSERT INTO events (title, category, date, time, location, venue, price, description, seats, has_seats)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, events)

    conn.commit()
    conn.close()
    print("✅ Database initialized!")
