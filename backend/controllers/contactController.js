const Contact = require("../models/Contact");

// Add emergency contact
const createContact = async (req, res) => {
  try {
    const { name, phone, relationship } = req.body;

    if (!name || !phone || !relationship) {
      return res.status(400).json({
        message: "Please provide all contact details"
      });
    }

    const contact = await Contact.create({
      name,
      phone,
      relationship,
      user: req.user.id
    });

    res.status(201).json({
      message: "Emergency contact added successfully",
      contact
    });
  } catch (error) {
    console.error("Create contact error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

// Get logged-in user's contacts
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      count: contacts.length,
      contacts
    });
  } catch (error) {
    console.error("Get contacts error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

// Delete emergency contact
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!contact) {
      return res.status(404).json({
        message: "Contact not found"
      });
    }

    res.json({
      message: "Emergency contact deleted successfully"
    });
  } catch (error) {
    console.error("Delete contact error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};
// Update emergency contact
const updateContact = async (req, res) => {
  try {
    const { name, phone, relationship } = req.body;

    if (!name || !phone || !relationship) {
      return res.status(400).json({
        message: "Please provide all contact details"
      });
    }

    const contact = await Contact.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        name,
        phone,
        relationship
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!contact) {
      return res.status(404).json({
        message: "Contact not found"
      });
    }

    res.json({
      message: "Emergency contact updated successfully",
      contact
    });
  } catch (error) {
    console.error("Update contact error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};
module.exports = {
  createContact,
  getContacts,
  deleteContact,
  updateContact
};