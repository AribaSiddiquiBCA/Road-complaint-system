import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const ROAD = [
  "Pothole",
  "Cracked Road",
  "Waterlogging",
  "Broken Barrier",
  "Speed Bump Damage",
];

const LIGHT = [
  "Light Not Working",
  "Flickering Light",
  "Broken Pole",
  "Cable Hanging",
  "Dim Light",
];

const GARBAGE = [
  "Overflowing Bin",
  "Garbage Dump",
  "Bad Smell",
  "Unclean Area",
];

export default function ReportIssue() {
  const navigate = useNavigate();

  const [type, setType] = useState("Road Damage");

  const [form, setForm] = useState({
    subtype: "",
    location: "",
    priority: "Medium",
    description: "",
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  }

  function handlePhoto(e) {
    const file = e.target.files[0];

    if (!file) return;

    setPhoto(file);

    const reader = new FileReader();

    reader.onload = (ev) => {
      setPreview(ev.target.result);
    };

    reader.readAsDataURL(file);
  }

  function validate() {
    const e = {};

    if (!form.subtype) e.subtype = "Select issue type";

    if (!form.location.trim())
      e.location = "Location is required";

    if (!form.description.trim())
      e.description = "Description is required";

    if (form.description.length < 10)
      e.description = "At least 10 characters";

    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errs = validate();

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      data.append("type", type);

      Object.keys(form).forEach((key) => {
        data.append(key, form[key]);
      });

      if (photo) {
        data.append("photo", photo);
      }

      const res = await API.post("/complaints", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert(
        `Complaint submitted successfully!\nComplaint Code: ${res.data.complaint_code}`
      );

      setForm({
        subtype: "",
        location: "",
        priority: "Medium",
        description: "",
      });

      setPhoto(null);
      setPreview(null);

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      setErrors({
        submit:
          err.response?.data?.message ||
          "Failed to submit complaint",
      });
    } finally {
      setLoading(false);
    }
  }

  let subtypes = ROAD;

  if (type === "Streetlight") subtypes = LIGHT;
  if (type === "Garbage") subtypes = GARBAGE;

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(to bottom right, #f8fafc, #eef4ff)",
        padding: "2rem 1rem",
      }}
    >
      <div
        style={{
          maxWidth: "760px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            marginBottom: "1.8rem",
          }}
        >
          <h2
            style={{
              fontSize: "30px",
              fontWeight: "700",
              color: "#0f172a",
              marginBottom: "6px",
            }}
          >
            🚧 Report an Issue
          </h2>

          <p
            style={{
              color: "#64748b",
              fontSize: "15px",
            }}
          >
            Help improve your area by reporting public issues.
          </p>
        </div>

        {errors.submit && (
          <div
            style={{
              background: "#fee2e2",
              border: "1px solid #ef4444",
              borderRadius: "12px",
              padding: "14px 16px",
              marginBottom: "1.5rem",
              color: "#991b1b",
              fontSize: "14px",
            }}
          >
            ❌ {errors.submit}
          </div>
        )}

        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "2rem",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(15, 23, 42, 0.05)",
          }}
        >
          {/* Tabs */}
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "2rem",
              flexWrap: "wrap",
            }}
          >
            {[
              "Road Damage",
              "Streetlight",
              "Garbage",
            ].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);

                  setForm((prev) => ({
                    ...prev,
                    subtype: "",
                  }));
                }}
                style={{
                  padding: "10px 18px",
                  borderRadius: "999px",
                  border:
                    type === t
                      ? "2px solid #0f2744"
                      : "1px solid #cbd5e1",
                  background:
                    type === t
                      ? "#0f2744"
                      : "white",
                  color:
                    type === t
                      ? "white"
                      : "#475569",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "0.2s",
                }}
              >
                {t === "Road Damage" && "🛣️ "}
                {t === "Streetlight" && "💡 "}
                {t === "Garbage" && "🗑️ "}
                {t}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div>
                <label style={labelStyle}>
                  Issue Type *
                </label>

                <select
                  name="subtype"
                  value={form.subtype}
                  onChange={handleChange}
                  style={{
                    ...inputStyle,
                    borderColor: errors.subtype
                      ? "#ef4444"
                      : "#dbe1ea",
                  }}
                >
                  <option value="">
                    Select issue...
                  </option>

                  {subtypes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                {errors.subtype && (
                  <span style={errorStyle}>
                    {errors.subtype}
                  </span>
                )}
              </div>

              <div>
                <label style={labelStyle}>
                  Priority
                </label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="High">
                    🔴 High – Urgent
                  </option>

                  <option value="Medium">
                    🟡 Medium – Important
                  </option>

                  <option value="Low">
                    🟢 Low – Minor
                  </option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={labelStyle}>
                Location *
              </label>

              <input
                type="text"
                name="location"
                placeholder="e.g. Near Main Gate, Lavasa"
                value={form.location}
                onChange={handleChange}
                style={{
                  ...inputStyle,
                  borderColor: errors.location
                    ? "#ef4444"
                    : "#dbe1ea",
                }}
              />

              {errors.location && (
                <span style={errorStyle}>
                  {errors.location}
                </span>
              )}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={labelStyle}>
                Description *
              </label>

              <textarea
                name="description"
                rows="5"
                placeholder="Describe the issue clearly..."
                value={form.description}
                onChange={handleChange}
                style={{
                  ...inputStyle,
                  resize: "vertical",
                  borderColor: errors.description
                    ? "#ef4444"
                    : "#dbe1ea",
                }}
              />

              {errors.description && (
                <span style={errorStyle}>
                  {errors.description}
                </span>
              )}
            </div>

            {/* Photo Upload */}
            <div style={{ marginBottom: "1.8rem" }}>
              <label style={labelStyle}>
                Upload Photo
              </label>

              <div
                onClick={() =>
                  document
                    .getElementById("photo-upload")
                    .click()
                }
                style={{
                  border: "2px dashed #cbd5e1",
                  borderRadius: "14px",
                  padding: "2rem",
                  textAlign: "center",
                  cursor: "pointer",
                  background: "#f8fafc",
                  transition: "0.2s",
                }}
              >
                <div
                  style={{
                    fontSize: "34px",
                    marginBottom: "8px",
                  }}
                >
                  📸
                </div>

                <p
                  style={{
                    margin: 0,
                    color: "#475569",
                    fontWeight: "500",
                  }}
                >
                  Click to upload an image
                </p>

                <small
                  style={{
                    color: "#94a3b8",
                  }}
                >
                  JPG, PNG supported
                </small>
              </div>

              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handlePhoto}
              />

              {preview && (
                <img
                  src={preview}
                  alt="preview"
                  style={{
                    width: "120px",
                    height: "90px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    marginTop: "12px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "12px",
                background:
                  "linear-gradient(to right, #0f2744, #1d4e89)",
                color: "white",
                fontWeight: "700",
                fontSize: "15px",
                cursor: "pointer",
                transition: "0.2s",
                boxShadow:
                  "0 8px 20px rgba(15,39,68,0.2)",
              }}
            >
              {loading
                ? "⏳ Submitting..."
                : "📤 Submit Complaint"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  marginBottom: "6px",
  fontSize: "13px",
  fontWeight: "600",
  color: "#334155",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #dbe1ea",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  background: "white",
};

const errorStyle = {
  color: "#ef4444",
  fontSize: "12px",
  marginTop: "4px",
  display: "block",
};