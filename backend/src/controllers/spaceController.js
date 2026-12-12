const { Op } = require('sequelize');
const nodemailer = require('nodemailer');
const { Space, Seat, Reservation, User } = require('../models');

// 1. ΔΗΜΙΟΥΡΓΙΑ ΧΩΡΟΥ (Create)
const createSpace = async (req, res) => {
    try {
        const { name, description, locationType, noiseLevel, isAvailable, capacity } = req.body;
        const space = await Space.create({
            name,
            description,
            locationType,
            noiseLevel,
            isAvailable: isAvailable !== undefined ? isAvailable : true, // <--- ΕΔΩ
            capacity: capacity ? Number(capacity) : 1
        });
        res.status(201).json(space);
    } catch (error) {
        console.error('Error creating space:', error);
        res.status(500).json({ error: 'Failed to create space' });
    }
};

// 2. ΔΙΑΓΡΑΦΗ ΧΩΡΟΥ (Delete)
const deleteSpace = async (req, res) => {
    try {
        const spaceId = req.params.id;
        console.log("Προσπάθεια διαγραφής χώρου με ID:", spaceId);

        const space = await Space.findByPk(spaceId, { include: [Seat] });
        if (!space) return res.status(404).json({ error: 'Ο χώρος δεν βρέθηκε' });

        const seatIds = space.Seats.map(seat => seat.id);

        // Διαγραφή Κρατήσεων 
        await Reservation.destroy({ where: { seatId: { [Op.in]: seatIds } } });
        console.log("Διαγράφηκαν οι κρατήσεις");

        // Διαγραφή Θέσεων
        await Seat.destroy({ where: { spaceId: spaceId } });
        console.log("Διαγράφηκαν οι θέσεις");

        // Διαγραφή Χώρου
        await space.destroy();
        console.log("Ο χώρος διαγράφηκε επιτυχώς");

        res.status(200).json({ message: 'Space deleted successfully' });
    } catch (err) {
        console.error('--- ΣΦΑΛΜΑ ΣΤΗ ΔΙΑΓΡΑΦΗ ---');
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

// 3. ΕΜΦΑΝΙΣΗ ΟΛΩΝ ΤΩΝ ΧΩΡΩΝ (Read)
const getSpaces = async (req, res) => {
    try {
        const spaces = await Space.findAll({ include: Seat });
        res.json(spaces);
    } catch (error) {
        console.error('Error fetching spaces:', error);
        res.status(500).json({ error: error.message });
    }
};

// 4. ΕΝΗΜΕΡΩΣΗ ΧΩΡΟΥ (Update / Edit)
const updateSpace = async (req, res) => {
    try {
        const spaceId = req.params.id;
        console.log("Ενημέρωση χώρου ID:", spaceId, "με δεδομένα:", req.body);

        const space = await Space.findByPk(spaceId);
        if (!space) return res.status(404).json({ error: 'Space not found' });

        await space.update({
            name: req.body.name || space.name,
            description: req.body.description || space.description,
            locationType: req.body.locationType || space.locationType,
            noiseLevel: req.body.noiseLevel || space.noiseLevel,
            isAccessible: req.body.isAccessible !== undefined ? req.body.isAccessible : space.isAccessible,
            capacity: req.body.capacity ? Number(req.body.capacity) : space.capacity
        });

        res.status(200).json(space);
    } catch (err) {
        console.error('--- ΣΦΑΛΜΑ ΣΤΟ EDIT ---');
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};


module.exports = { getSpaces, createSpace, deleteSpace, updateSpace };