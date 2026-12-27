
const User = require("../models/User");

// GET LOGGED-IN USER PROFILE
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Profile retrieved successfully",
      user
    });

  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "Unable to retrieve profile"
    });
  }
};


// UPDATE LOGGED-IN USER PROFILE
const updateProfile = async (req, res) => {
  try {
    const { name, profileImage } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Please provide a valid name"
        });
      }

      updates.name = name.trim();
    }

    if (profileImage !== undefined) {
      if (typeof profileImage !== "string") {
        return res.status(400).json({
          message: "Invalid profile image"
        });
      }

      updates.profileImage = profileImage;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No profile information provided"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      message: "Unable to update profile"
    });
  }
};


module.exports = {
  getProfile,
  updateProfile
};
