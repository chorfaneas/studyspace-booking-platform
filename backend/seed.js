const bcrypt = require('bcrypt');
const { sequelize, User, Space, Seat, Reservation, Review } = require('./src/models');

async function seedDatabase() {
    try {
        console.log('🔄 Γίνεται καθαρισμός και συγχρονισμός της βάσης δεδομένων...');
        await sequelize.sync({ force: true });
        console.log('✅ Η βάση καθάρισε! Ξεκινάει η προσθήκη δεδομένων...');

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash('123456', saltRounds);

        // --- 1. ΧΡΗΣΤΕΣ ---
        const admin = await User.create({
            firstName: "Κώστας", lastName: "Διαχειριστής",
            email: "admin@coworking.gr", mobile: "6900000000",
            password: hashedPassword, role: "admin",
            photoUrl: "https://ui-avatars.com/api/?name=Kostas+Admin&background=random"
        });

        const user1 = await User.create({
            firstName: "Γιώργος", lastName: "Παπαδόπουλος",
            email: "giorgos@example.com", mobile: "6900000001",
            password: hashedPassword, role: "user",
            photoUrl: "https://ui-avatars.com/api/?name=Giorgos+Papadopoulos&background=random"
        });


        const user2 = await User.create({
            firstName: "Μαρία", lastName: "Παπαδοπούλου",
            email: "maria@example.com", mobile: "6900000002",
            password: hashedPassword, role: "user",
            photoUrl: "https://ui-avatars.com/api/?name=Maria+Papadopoulou&background=random"
        });

        // --- 2. ΧΩΡΟΙ ---
        const space1 = await Space.create({
            name: "Αναγνωστήριο 'Απόλυτη Σιωπή'",
            description: "Εσωτερικός χώρος με απόλυτη ησυχία, ιδανικός για διάβασμα και εργασία.",
            locationType: "indoor",
            noiseLevel: "quiet",
            capacity: 15, isAvailable: true
        });

        const space2 = await Space.create({
            name: "Meeting Room 'The Hub'",
            description: "Ιδιωτική αίθουσα συναντήσεων εξοπλισμένη με οθόνες, προβολέα και πίνακα.",
            locationType: "indoor",
            noiseLevel: "loud",
            capacity: 6, isAvailable: true
        });

        const space3 = await Space.create({
            name: "Αυλή Χαλάρωσης & Συνεργασίας",
            description: "Πανέμορφη αυλή με φυτά και σκιά, ιδανική για χαλαρό networking.",
            locationType: "outdoor",
            noiseLevel: "quiet",
            capacity: 20, isAvailable: true
        });


        const space4 = await Space.create({
            name: "Ταράτσα 'City View'",
            description: "Ανοιχτή ταράτσα με θέα την πόλη, για αυτούς που εμπνέονται από το αστικό τοπίο.",
            locationType: "outdoor",
            noiseLevel: "loud",
            capacity: 30, isAvailable: true
        });

        // --- 3. ΘΕΣΕΙΣ ---
        const seats = await Seat.bulkCreate([
            { capacity: 1, seatType: "Γραφείο εργασίας", hasPowerOutlet: true, spaceId: space1.id },
            { capacity: 1, seatType: "Καναπές", hasPowerOutlet: false, spaceId: space1.id },
            { capacity: 6, seatType: "Τραπέζι Συνεδριάσεων", hasPowerOutlet: true, spaceId: space2.id },
            { capacity: 4, seatType: "Τραπέζι Συνεδριάσεων", hasPowerOutlet: true, spaceId: space2.id },
            { capacity: 2, seatType: "Τραπέζι Εξωτερικού", hasPowerOutlet: false, spaceId: space3.id },
            { capacity: 4, seatType: "Καναπές", hasPowerOutlet: true, spaceId: space3.id },
            { capacity: 1, seatType: "Σκαμπό", hasPowerOutlet: true, spaceId: space4.id },
            { capacity: 2, seatType: "Τραπέζι", hasPowerOutlet: false, spaceId: space4.id },
        ]);

        // --- 4. ΚΡΑΤΗΣΕΙΣ ---
        const today = new Date();

        // Κράτηση #1: Παρελθοντική (attended) - Γιώργος
        const pastDate = new Date(today);
        pastDate.setDate(today.getDate() - 2);
        const pastDateStr = pastDate.toISOString().split('T')[0];

        const res1 = await Reservation.create({
            code: "RES-PAST0000001",
            userId: user1.id, seatId: seats[0].id, spaceId: space1.id,
            reservationDate: pastDateStr,
            startTime: "10:00:00",
            endTime: "14:00:00",
            status: 'active', hasAttended: true, guests: 1
        });

        // Κράτηση #2: Μελλοντική - Μαρία
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + 1);
        const futureDateStr = futureDate.toISOString().split('T')[0];

        const res2 = await Reservation.create({
            code: "RES-FUTURE000002",
            userId: user2.id, seatId: seats[3].id, spaceId: space2.id,
            reservationDate: futureDateStr,
            startTime: "15:00:00",
            endTime: "17:00:00",
            status: 'active', hasAttended: false, guests: 4
        });

        // Κράτηση #3: Ακυρωμένη - Γιώργος
        const futureDate2 = new Date(today);
        futureDate2.setDate(today.getDate() + 2);
        const futureDate2Str = futureDate2.toISOString().split('T')[0];

        const res3 = await Reservation.create({
            code: "RES-CANCEL000003",
            userId: user1.id, seatId: seats[4].id, spaceId: space3.id,
            reservationDate: futureDate2Str,
            startTime: "09:00:00",
            endTime: "11:00:00",
            status: 'cancelled', hasAttended: false, guests: 2
        });

        // --- 5. ΑΞΙΟΛΟΓΗΣΗ ---
        await Review.create({
            userId: user1.id, reservationId: res1.id,
            spaceRating: 5, staffRating: 4,
            comments: "Τέλειος χώρος, ιδανικός για συγκέντρωση!"
        });

        console.log('🎉 Η βάση γέμισε επιτυχώς!');
        console.log('----------------------------------------------------');
        console.log('🔐 Admin:  admin@coworking.gr   | 123456');
        console.log('👤 User 1: giorgos@example.com  | 123456');
        console.log('👤 User 2: maria@example.com    | 123456');
        console.log('----------------------------------------------------');
        process.exit(0);
    } catch (error) {
        console.error('❌ Σφάλμα κατά το seeding:', error);
        process.exit(1);
    }
}

seedDatabase();