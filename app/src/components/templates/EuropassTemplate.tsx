import { CVData } from "@/lib/types";

interface Props {
  data: CVData;
}

export default function EuropassTemplate({ data }: Props) {
  const { personalInfo, experience, education, skills, languages, customSections = [] } = data;

  const blue = "#003399";
  const lightBlue = "#e8ecf4";

  return (
    <div
      style={{
        width: "210mm",
        minHeight: "297mm",
        background: "#ffffff",
        fontFamily: "'Outfit', sans-serif",
        color: "#1a1a1a",
        padding: "0",
      }}
    >
      {/* Header */}
      <header
        style={{
          background: blue,
          color: "#ffffff",
          padding: "24px 32px",
          display: "flex",
          alignItems: "center",
          gap: "18px",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            fontWeight: 700,
            border: "2px solid rgba(255,255,255,0.4)",
            flexShrink: 0,
          }}
        >
          {personalInfo.fullName
            ? personalInfo.fullName
                .trim()
                .split(/\s+/)
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)
            : "CV"}
        </div>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: "-0.01em" }}>
            {personalInfo.fullName || "Your Name"}
          </h1>
          <p style={{ fontSize: 12, margin: "4px 0 0", opacity: 0.9 }}>{personalInfo.title || "Professional Title"}</p>
        </div>
      </header>

      {/* Contact bar */}
      <div
        style={{
          background: lightBlue,
          padding: "8px 32px",
          display: "flex",
          flexWrap: "wrap",
          gap: "12px 20px",
          fontSize: 9,
          color: "#1a1a1a",
          borderBottom: "1px solid #c9d2e8",
        }}
      >
        {personalInfo.email && <span>{personalInfo.email}</span>}
        {personalInfo.phone && <span>{personalInfo.phone}</span>}
        {personalInfo.location && <span>{personalInfo.location}</span>}
        {personalInfo.website && <span>{personalInfo.website}</span>}
        {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
      </div>

      <div style={{ padding: "20px 32px", display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Summary */}
        {personalInfo.summary && (
          <section>
            <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              About Me
            </h2>
            <p style={{ fontSize: 10, lineHeight: 1.6, margin: 0, whiteSpace: "pre-line" }}>{personalInfo.summary}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section>
            <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Work Experience
            </h2>
            {experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3 style={{ fontSize: 11, fontWeight: 700, margin: 0 }}>{exp.position}</h3>
                  <span style={{ fontSize: 9, color: "#666", whiteSpace: "nowrap" }}>
                    {exp.startDate} — {exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                <p style={{ fontSize: 10, color: "#444", margin: "2px 0 4px", fontStyle: "italic" }}>{exp.company}</p>
                {exp.description && <p style={{ fontSize: 9.5, lineHeight: 1.6, margin: 0, whiteSpace: "pre-line" }}>{exp.description}</p>}
              </div>
            ))}
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Education
            </h2>
            {education.map((edu) => (
              <div key={edu.id} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3 style={{ fontSize: 11, fontWeight: 700, margin: 0 }}>
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ""}
                  </h3>
                  <span style={{ fontSize: 9, color: "#666", whiteSpace: "nowrap" }}>
                    {edu.startDate} — {edu.endDate}
                  </span>
                </div>
                <p style={{ fontSize: 10, color: "#444", margin: "2px 0 4px", fontStyle: "italic" }}>{edu.institution}</p>
                {edu.description && <p style={{ fontSize: 9.5, lineHeight: 1.6, margin: 0, whiteSpace: "pre-line" }}>{edu.description}</p>}
              </div>
            ))}
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section>
            <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Skills
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {skills.map((skill) => (
                <span
                  key={skill.id}
                  style={{
                    fontSize: 9,
                    padding: "3px 10px",
                    background: lightBlue,
                    border: "1px solid #c9d2e8",
                    borderRadius: 4,
                    color: "#1a1a1a",
                    fontWeight: 500,
                  }}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Languages */}
        {languages.length > 0 && (
          <section>
            <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Languages
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}>
              {languages.map((lang) => (
                <span key={lang.id} style={{ fontSize: 9.5 }}>
                  <strong>{lang.name}</strong> <span style={{ color: "#666" }}>({lang.proficiency})</span>
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Custom Sections */}
        {customSections.length > 0 &&
          customSections.map((sec) => {
            if (!sec.title && (!sec.items || sec.items.length === 0)) return null;
            return (
              <section key={sec.id}>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: blue, borderBottom: "2px solid " + blue, paddingBottom: 4, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {sec.title || "Additional"}
                </h2>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 9.5, lineHeight: 1.6 }}>
                  {sec.items.map((item) => (item.text ? <li key={item.id}>{item.text}</li> : null))}
                </ul>
              </section>
            );
          })}
      </div>
    </div>
  );
}