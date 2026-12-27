
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getUserProfile,
  updateUserProfile
} from "../services/api";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    profileImage: ""
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load profile from MongoDB
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getUserProfile();

        setProfile(response.data.user);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  // Select profile picture
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setMessage("");
    setSelectedImage(file);
    setProfile({
      ...profile,
      profileImage: URL.createObjectURL(file)
    });
  };

  // Remove profile picture
  const handleRemoveImage = () => {
    setSelectedImage(null);

    setProfile({
      ...profile,
      profileImage: ""
    });
  };

  // Save profile to MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      let imageData = profile.profileImage;

      if (selectedImage) {
        imageData = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;

          reader.readAsDataURL(selectedImage);
        });
      }

      const response = await updateUserProfile({
        name: profile.name,
        profileImage: imageData
      });

      setProfile(response.data.user);
      setSelectedImage(null);
      setIsEditing(false);
      setMessage("Profile updated successfully!");

      localStorage.setItem("name", response.data.user.name);
      localStorage.setItem("email", response.data.user.email);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSelectedImage(null);
    setIsEditing(false);
    setMessage("");
    setError("");
    setLoading(true);

    getUserProfile()
      .then((response) => {
        setProfile(response.data.user);
      })
      .catch(() => {
        setError("Unable to reload profile.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const initials = profile.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "NU";

  if (loading) {
    return <div className="profile-container">Loading profile...</div>;
  }

  return (
    <div className="profile-container">

      <div className="profile-header">
  <div>
    <h1>👤 My Profile</h1>
    <p>Manage your NIDRA account and personal information.</p>
  </div>

  <div className="profile-header-actions">
    <span className="profile-badge">🛡️ NIDRA Member</span>

    <button
      className="dashboard-button"
      onClick={() => navigate("/dashboard")}
    >
      🏠 Dashboard
    </button>
  </div>
</div>

      <div className="profile-card">

        <div className="profile-banner"></div>

        <div className="profile-main">

          <div className="profile-avatar">
            {profile.profileImage ? (
              <img src={profile.profileImage} alt="Profile" />
            ) : (
              initials
            )}
          </div>
          {isEditing && (
  <div className="profile-photo-actions">
    <label htmlFor="profilePhoto" className="profile-upload-btn">
      <span>📷</span> Change Photo
    </label>

    <input
      id="profilePhoto"
      type="file"
      accept="image/png,image/jpeg,image/webp"
      onChange={handleImageChange}
      hidden
    />

    {profile.profileImage && (
      <button
        type="button"
        className="profile-remove-btn"
        onClick={handleRemoveImage}
      >
        Remove Photo
      </button>
    )}
  </div>
)}

          <div className="profile-user-details">
            <h2>{profile.name || "NIDRA User"}</h2>
            <p>{profile.email}</p>
          </div>

          {!isEditing && (
            <button
              className="profile-edit-btn"
              onClick={() => {
                setMessage("");
                setError("");
                setIsEditing(true);
              }}
            >
              ✏️ Edit Profile
            </button>
          )}

        </div>

        {message && (
          <div className="profile-success">{message}</div>
        )}

        {error && (
          <div className="profile-error">{error}</div>
        )}

        <div className="profile-information">
          <h3>Personal Information</h3>

        
<form onSubmit={handleSave}>

  <div className="profile-fields">

    <div className="profile-field">
      <label>Full Name</label>
      <input
        type="text"
        name="name"
        value={profile.name}
        onChange={handleChange}
        disabled={!isEditing}
        required
      />
    </div>

    <div className="profile-field">
      <label>Email Address</label>
      <input
        type="email"
        value={profile.email}
        disabled
      />
    </div>

  </div>

  {isEditing && (
    <div className="profile-actions">

      <button
        type="submit"
        className="profile-save-btn"
        disabled={saving}
      >
        {saving ? "Saving..." : "💾 Save Changes"}
      </button>

      <button
        type="button"
        className="profile-cancel-btn"
        onClick={handleCancel}
        disabled={saving}
      >
        Cancel
      </button>

    </div>
  )}

</form>

        </div>

      </div>

      <div className="profile-security-card">
        <div className="security-icon">🔐</div>

        <div>
          <h3>Account Security</h3>
          <p>
            Your NIDRA account is protected by authentication.
            Keep your login credentials private.
          </p>
        </div>
      </div>

      <p className="profile-footer">
        NIDRA – Your Personal Safety Companion 🛡️
      </p>

    </div>
  );
}

export default Profile;
