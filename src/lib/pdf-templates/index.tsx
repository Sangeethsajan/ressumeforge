import React from "react";
import { Document, Page, View, Text, Link, StyleSheet } from "@react-pdf/renderer";
import type { ResumeData } from "@/lib/types";
import { LINK_SEP } from "@/lib/html-templates/types";

// ─── Helpers ────────────────────────────────────────────────────────────────

function parseField(field: string | undefined | null): { display: string; href: string } | null {
  if (!field) return null;
  if (field.includes(LINK_SEP)) {
    const idx = field.indexOf(LINK_SEP);
    const display = field.slice(0, idx);
    const raw = field.slice(idx + 1);
    return { display, href: /^https?:\/\//i.test(raw) ? raw : `https://${raw}` };
  }
  if (/^https?:\/\//i.test(field)) return { display: field, href: field };
  if (/^[a-z0-9].*\.[a-z]{2,}/i.test(field)) return { display: field, href: `https://${field}` };
  return { display: field, href: `https://${field}` };
}

function ContactLink({
  field,
  style,
}: {
  field: string | undefined | null;
  style: Record<string, unknown>;
}) {
  const parsed = parseField(field);
  if (!parsed) return null;
  return (
    <Link src={parsed.href} style={style as never}>
      {parsed.display}
    </Link>
  );
}

function Bullets({
  bullets,
  dotStyle,
  textStyle,
  indent = 8,
}: {
  bullets: string[];
  dotStyle: Record<string, unknown>;
  textStyle: Record<string, unknown>;
  indent?: number;
}) {
  return (
    <>
      {bullets.map((b, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 1, marginLeft: indent }}>
          <Text style={dotStyle as never}>{"• "}</Text>
          <Text style={{ flex: 1, ...(textStyle as object) } as never}>{b}</Text>
        </View>
      ))}
    </>
  );
}

// ─── Classic Professional ────────────────────────────────────────────────────

const classicS = StyleSheet.create({
  page: { fontFamily: "Times-Roman", fontSize: 9.5, color: "#1a1a1a", padding: "18mm 20mm 14mm" },
  name: { fontFamily: "Times-Bold", fontSize: 22, textAlign: "center", marginBottom: 3 },
  contactRow: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", marginBottom: 5 },
  contactText: { fontSize: 8.5, color: "#555" },
  sep: { fontSize: 8.5, color: "#bbb", marginHorizontal: 4 },
  rule: { borderBottomWidth: 1.5, borderBottomColor: "#1a1a1a", marginBottom: 5 },
  h2: {
    fontFamily: "Times-Bold",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    borderBottomWidth: 1,
    borderBottomColor: "#999",
    paddingBottom: 2,
    marginTop: 9,
    marginBottom: 4,
  },
  entryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
  entryLeft: { flex: 1, marginRight: 8 },
  entryTitle: { fontFamily: "Times-Bold", fontSize: 10 },
  entrySub: { fontFamily: "Times-Italic", fontSize: 9.5, color: "#333" },
  entryDate: { fontSize: 8.5, color: "#555", textAlign: "right" },
  summary: { fontSize: 9.5, color: "#333", lineHeight: 1.35 },
  skillCat: { fontFamily: "Times-Bold", fontSize: 9 },
  skillVal: { fontSize: 9 },
});

function ClassicSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <Text style={classicS.h2}>{label}</Text>
      {children}
    </>
  );
}

function ClassicProfessionalDoc({ resume: r }: { resume: ResumeData }) {
  const c = r.contact;
  const plainParts = [c.email, c.phone, c.location].filter(Boolean) as string[];
  const linkParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean) as string[];

  return (
    <Document>
      <Page size="A4" style={classicS.page}>
        <Text style={classicS.name}>{c.full_name}</Text>

        <View style={classicS.contactRow}>
          {[...plainParts, ...linkParts].map((p, i) => (
            <React.Fragment key={i}>
              {i > 0 && <Text style={classicS.sep}>|</Text>}
              {linkParts.includes(p) ? (
                <ContactLink field={p} style={classicS.contactText} />
              ) : (
                <Text style={classicS.contactText}>{p}</Text>
              )}
            </React.Fragment>
          ))}
        </View>

        <View style={classicS.rule} />

        {r.summary && (
          <ClassicSection label="Professional Summary">
            <Text style={classicS.summary}>{r.summary}</Text>
          </ClassicSection>
        )}

        {r.experience?.length > 0 && (
          <ClassicSection label="Experience">
            {r.experience.map((exp, i) => (
              <View key={i} style={{ marginBottom: 7 }} wrap={false}>
                <View style={classicS.entryRow}>
                  <View style={classicS.entryLeft}>
                    <Text>
                      <Text style={classicS.entryTitle}>{exp.title}</Text>
                      <Text style={classicS.entrySub}>
                        {" — "}
                        {exp.company}
                        {exp.location ? `, ${exp.location}` : ""}
                      </Text>
                    </Text>
                  </View>
                  <Text style={classicS.entryDate}>
                    {exp.start_date} – {exp.end_date}
                  </Text>
                </View>
                {exp.bullets?.length > 0 && (
                  <Bullets
                    bullets={exp.bullets}
                    dotStyle={{ fontSize: 9.5 }}
                    textStyle={{ fontSize: 9.5 }}
                  />
                )}
              </View>
            ))}
          </ClassicSection>
        )}

        {r.education?.length > 0 && (
          <ClassicSection label="Education">
            {r.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 6 }} wrap={false}>
                <View style={classicS.entryRow}>
                  <View style={classicS.entryLeft}>
                    <Text>
                      <Text style={classicS.entryTitle}>{edu.degree}</Text>
                      <Text style={classicS.entrySub}>
                        {" — "}
                        {edu.institution}
                        {edu.location ? `, ${edu.location}` : ""}
                      </Text>
                    </Text>
                  </View>
                  <Text style={classicS.entryDate}>{edu.graduation_date}</Text>
                </View>
                {edu.gpa && (
                  <Text style={{ fontSize: 8.5, color: "#555" }}>GPA: {edu.gpa}</Text>
                )}
              </View>
            ))}
          </ClassicSection>
        )}

        {r.skills && Object.keys(r.skills).length > 0 && (
          <ClassicSection label="Skills">
            {Object.entries(r.skills).map(([cat, vals], i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
                <Text style={classicS.skillCat}>{cat}: </Text>
                <Text style={{ flex: 1, ...classicS.skillVal }}>{vals.join(", ")}</Text>
              </View>
            ))}
          </ClassicSection>
        )}

        {r.certifications && r.certifications.length > 0 && (
          <ClassicSection label="Certifications">
            <Bullets
              bullets={r.certifications!.map(
                (c) => `${c.name} — ${c.issuer}${c.date ? ` (${c.date})` : ""}`
              )}
              dotStyle={{ fontSize: 9.5 }}
              textStyle={{ fontSize: 9.5 }}
            />
          </ClassicSection>
        )}

        {r.projects && r.projects.length > 0 && (
          <ClassicSection label="Projects">
            {r.projects!.map((p, i) => (
              <View key={i} style={{ marginBottom: 5 }} wrap={false}>
                <Text>
                  <Text style={classicS.entryTitle}>{p.name}</Text>
                  {p.technologies?.length > 0 && (
                    <Text style={{ fontSize: 8.5, color: "#555" }}>
                      {" "}[{p.technologies.join(", ")}]
                    </Text>
                  )}
                </Text>
                <Text style={{ fontSize: 9.5 }}>{p.description}</Text>
              </View>
            ))}
          </ClassicSection>
        )}
      </Page>
    </Document>
  );
}

// ─── Modern Minimal ──────────────────────────────────────────────────────────

const modernS = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: "#1e293b", padding: "16mm 22mm 14mm" },
  name: { fontFamily: "Helvetica-Bold", fontSize: 24, color: "#1e293b", marginBottom: 3 },
  contactRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  contactText: { fontSize: 8, color: "#64748b" },
  sep: { fontSize: 8, color: "#cbd5e1", marginHorizontal: 5 },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 2,
    color: "#4f46e5",
    marginTop: 10,
    marginBottom: 5,
  },
  entryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 9.5 },
  entrySub: { fontSize: 9, color: "#475569" },
  entryDate: { fontSize: 8, color: "#94a3b8", textAlign: "right" },
  summary: { fontSize: 9, color: "#475569", lineHeight: 1.4 },
  skillCat: { fontFamily: "Helvetica-Bold", fontSize: 8.5, color: "#4f46e5" },
  skillVal: { fontSize: 8.5, color: "#334155" },
});

function ModernSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <View style={{ borderTopWidth: 1, borderTopColor: "#e2e8f0", marginTop: 2 }}>
        <Text style={modernS.h2}>{label}</Text>
      </View>
      {children}
    </>
  );
}

function ModernMinimalDoc({ resume: r }: { resume: ResumeData }) {
  const c = r.contact;
  const parts = [c.email, c.phone, c.location].filter(Boolean) as string[];
  const linkParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean) as string[];

  return (
    <Document>
      <Page size="A4" style={modernS.page}>
        <Text style={modernS.name}>{c.full_name}</Text>

        <View style={modernS.contactRow}>
          {[...parts, ...linkParts].map((p, i) => (
            <React.Fragment key={i}>
              {i > 0 && <Text style={modernS.sep}>·</Text>}
              {linkParts.includes(p) ? (
                <ContactLink field={p} style={{ ...modernS.contactText, color: "#4f46e5" }} />
              ) : (
                <Text style={modernS.contactText}>{p}</Text>
              )}
            </React.Fragment>
          ))}
        </View>

        {r.summary && (
          <ModernSection label="About">
            <Text style={modernS.summary}>{r.summary}</Text>
          </ModernSection>
        )}

        {r.experience?.length > 0 && (
          <ModernSection label="Experience">
            {r.experience.map((exp, i) => (
              <View key={i} style={{ marginBottom: 8 }} wrap={false}>
                <View style={modernS.entryRow}>
                  <Text style={modernS.entryTitle}>{exp.title}</Text>
                  <Text style={modernS.entryDate}>
                    {exp.start_date} – {exp.end_date}
                  </Text>
                </View>
                <Text style={modernS.entrySub}>
                  {exp.company}
                  {exp.location ? ` · ${exp.location}` : ""}
                </Text>
                {exp.bullets?.length > 0 && (
                  <Bullets
                    bullets={exp.bullets}
                    dotStyle={{ fontSize: 8.5, color: "#94a3b8" }}
                    textStyle={{ fontSize: 8.5, color: "#334155" }}
                    indent={6}
                  />
                )}
              </View>
            ))}
          </ModernSection>
        )}

        {r.education?.length > 0 && (
          <ModernSection label="Education">
            {r.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 6 }} wrap={false}>
                <View style={modernS.entryRow}>
                  <Text style={modernS.entryTitle}>{edu.degree}</Text>
                  <Text style={modernS.entryDate}>{edu.graduation_date}</Text>
                </View>
                <Text style={modernS.entrySub}>
                  {edu.institution}
                  {edu.gpa ? ` · GPA ${edu.gpa}` : ""}
                </Text>
              </View>
            ))}
          </ModernSection>
        )}

        {r.skills && Object.keys(r.skills).length > 0 && (
          <ModernSection label="Skills">
            {Object.entries(r.skills).map(([cat, vals], i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
                <Text style={modernS.skillCat}>{cat}: </Text>
                <Text style={{ flex: 1, ...modernS.skillVal }}>{vals.join(", ")}</Text>
              </View>
            ))}
          </ModernSection>
        )}

        {r.certifications && r.certifications.length > 0 && (
          <ModernSection label="Certifications">
            <Bullets
              bullets={r.certifications!.map(
                (c) => `${c.name} — ${c.issuer}${c.date ? ` (${c.date})` : ""}`
              )}
              dotStyle={{ fontSize: 8.5, color: "#94a3b8" }}
              textStyle={{ fontSize: 8.5 }}
              indent={6}
            />
          </ModernSection>
        )}

        {r.projects && r.projects.length > 0 && (
          <ModernSection label="Projects">
            {r.projects!.map((p, i) => (
              <View key={i} style={{ marginBottom: 5 }} wrap={false}>
                <Text style={modernS.entryTitle}>{p.name}</Text>
                {p.technologies?.length > 0 && (
                  <Text style={{ fontSize: 8, color: "#4f46e5" }}>{p.technologies.join(" · ")}</Text>
                )}
                <Text style={{ fontSize: 8.5, color: "#475569" }}>{p.description}</Text>
              </View>
            ))}
          </ModernSection>
        )}
      </Page>
    </Document>
  );
}

// ─── Bold Executive ──────────────────────────────────────────────────────────

const boldS = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: "#0f172a" },
  header: { backgroundColor: "#0f172a", padding: "16mm 22mm 12mm" },
  name: { fontFamily: "Helvetica-Bold", fontSize: 26, color: "#ffffff", marginBottom: 4 },
  contactRow: { flexDirection: "row", flexWrap: "wrap" },
  contactText: { fontSize: 8.5, color: "#94a3b8" },
  sep: { fontSize: 8.5, color: "#334155", marginHorizontal: 5 },
  body: { padding: "12mm 22mm 14mm" },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 2,
    color: "#0f172a",
    borderBottomWidth: 2,
    borderBottomColor: "#0f172a",
    paddingBottom: 3,
    marginTop: 10,
    marginBottom: 5,
  },
  entryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 9.5, color: "#0f172a" },
  entrySub: { fontSize: 9, color: "#475569" },
  entryDate: { fontSize: 8, color: "#64748b", textAlign: "right" },
  summary: { fontSize: 9, color: "#334155", lineHeight: 1.4 },
  skillCat: { fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  skillVal: { fontSize: 8.5, color: "#334155" },
});

function BoldSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <Text style={boldS.h2}>{label}</Text>
      {children}
    </>
  );
}

function BoldExecutiveDoc({ resume: r }: { resume: ResumeData }) {
  const c = r.contact;
  const parts = [c.email, c.phone, c.location].filter(Boolean) as string[];
  const linkParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean) as string[];

  return (
    <Document>
      <Page size="A4" style={boldS.page}>
        <View style={boldS.header}>
          <Text style={boldS.name}>{c.full_name}</Text>
          <View style={boldS.contactRow}>
            {[...parts, ...linkParts].map((p, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Text style={boldS.sep}>|</Text>}
                {linkParts.includes(p) ? (
                  <ContactLink field={p} style={boldS.contactText} />
                ) : (
                  <Text style={boldS.contactText}>{p}</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={boldS.body}>
          {r.summary && (
            <BoldSection label="Executive Summary">
              <Text style={boldS.summary}>{r.summary}</Text>
            </BoldSection>
          )}

          {r.experience?.length > 0 && (
            <BoldSection label="Professional Experience">
              {r.experience.map((exp, i) => (
                <View key={i} style={{ marginBottom: 8 }} wrap={false}>
                  <View style={boldS.entryRow}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={boldS.entryTitle}>{exp.title}</Text>
                      <Text style={boldS.entrySub}>
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </Text>
                    </View>
                    <Text style={boldS.entryDate}>
                      {exp.start_date} – {exp.end_date}
                    </Text>
                  </View>
                  {exp.bullets?.length > 0 && (
                    <Bullets
                      bullets={exp.bullets}
                      dotStyle={{ fontSize: 9, color: "#64748b" }}
                      textStyle={{ fontSize: 9, color: "#0f172a" }}
                    />
                  )}
                </View>
              ))}
            </BoldSection>
          )}

          {r.education?.length > 0 && (
            <BoldSection label="Education">
              {r.education.map((edu, i) => (
                <View key={i} style={{ marginBottom: 6 }} wrap={false}>
                  <View style={boldS.entryRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={boldS.entryTitle}>{edu.degree}</Text>
                      <Text style={boldS.entrySub}>{edu.institution}</Text>
                    </View>
                    <Text style={boldS.entryDate}>{edu.graduation_date}</Text>
                  </View>
                  {edu.gpa && (
                    <Text style={{ fontSize: 8.5, color: "#64748b" }}>GPA: {edu.gpa}</Text>
                  )}
                </View>
              ))}
            </BoldSection>
          )}

          {r.skills && Object.keys(r.skills).length > 0 && (
            <BoldSection label="Core Competencies">
              {Object.entries(r.skills).map(([cat, vals], i) => (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
                  <Text style={boldS.skillCat}>{cat}: </Text>
                  <Text style={{ flex: 1, ...boldS.skillVal }}>{vals.join(", ")}</Text>
                </View>
              ))}
            </BoldSection>
          )}

          {r.certifications && r.certifications.length > 0 && (
            <BoldSection label="Certifications">
              <Bullets
                bullets={r.certifications!.map(
                  (c) => `${c.name} — ${c.issuer}${c.date ? ` (${c.date})` : ""}`
                )}
                dotStyle={{ fontSize: 9, color: "#64748b" }}
                textStyle={{ fontSize: 9 }}
              />
            </BoldSection>
          )}
        </View>
      </Page>
    </Document>
  );
}

// ─── Two Column Creative ─────────────────────────────────────────────────────

const twoColS = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 9, color: "#1e293b", flexDirection: "row" },
  sidebar: { width: "38%", backgroundColor: "#1e293b", padding: "20mm 14mm 14mm", color: "#e2e8f0" },
  main: { flex: 1, padding: "20mm 18mm 14mm" },
  sName: { fontFamily: "Helvetica-Bold", fontSize: 17, color: "#ffffff", marginBottom: 2, lineHeight: 1.2 },
  sLatestTitle: { fontSize: 8.5, color: "#94a3b8", marginBottom: 14 },
  sH3: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "#818cf8",
    marginTop: 12,
    marginBottom: 5,
  },
  sInfo: { fontSize: 8, color: "#cbd5e1", marginBottom: 2, lineHeight: 1.3 },
  sSkillCat: { fontFamily: "Helvetica-Bold", fontSize: 8, color: "#e2e8f0", marginTop: 4, marginBottom: 1 },
  sSkillVals: { fontSize: 7.5, color: "#94a3b8", lineHeight: 1.35 },
  sCert: { fontSize: 8, color: "#cbd5e1", marginBottom: 4 },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "#1e293b",
    borderBottomWidth: 2,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 3,
    marginTop: 10,
    marginBottom: 5,
  },
  entryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
  role: { fontFamily: "Helvetica-Bold", fontSize: 9.5, color: "#0f172a" },
  co: { fontSize: 9, color: "#475569" },
  date: { fontSize: 7.5, color: "#94a3b8", textAlign: "right" },
  summary: { fontSize: 9, color: "#475569", lineHeight: 1.35, marginBottom: 4 },
});

function TwoColSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <Text style={twoColS.h2}>{label}</Text>
      {children}
    </>
  );
}

function TwoColumnCreativeDoc({ resume: r }: { resume: ResumeData }) {
  const c = r.contact;
  const latestTitle = r.experience?.[0]?.title ?? "";
  const linkParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean) as string[];

  return (
    <Document>
      <Page size="A4" style={twoColS.page}>
        {/* Sidebar */}
        <View style={twoColS.sidebar}>
          <Text style={twoColS.sName}>{c.full_name}</Text>
          {latestTitle && <Text style={twoColS.sLatestTitle}>{latestTitle}</Text>}

          <Text style={twoColS.sH3}>Contact</Text>
          {c.email && <Text style={twoColS.sInfo}>{c.email}</Text>}
          {c.phone && <Text style={twoColS.sInfo}>{c.phone}</Text>}
          {c.location && <Text style={twoColS.sInfo}>{c.location}</Text>}
          {linkParts.map((p, i) => {
            const parsed = parseField(p);
            return parsed ? (
              <Text key={i} style={twoColS.sInfo}>
                {parsed.display}
              </Text>
            ) : null;
          })}

          {r.skills && Object.keys(r.skills).length > 0 && (
            <>
              <Text style={twoColS.sH3}>Skills</Text>
              {Object.entries(r.skills).map(([cat, vals], i) => (
                <View key={i}>
                  <Text style={twoColS.sSkillCat}>{cat}</Text>
                  <Text style={twoColS.sSkillVals}>{vals.join(", ")}</Text>
                </View>
              ))}
            </>
          )}

          {r.certifications && r.certifications.length > 0 && (
            <>
              <Text style={twoColS.sH3}>Certifications</Text>
              {r.certifications!.map((cert, i) => (
                <View key={i} style={twoColS.sCert}>
                  <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 8 }}>{cert.name}</Text>
                  <Text style={{ fontSize: 7.5, color: "#94a3b8" }}>{cert.issuer}</Text>
                </View>
              ))}
            </>
          )}

          {r.education?.length > 0 && (
            <>
              <Text style={twoColS.sH3}>Education</Text>
              {r.education.map((edu, i) => (
                <View key={i} style={{ marginBottom: 6 }}>
                  <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 8, color: "#e2e8f0" }}>
                    {edu.degree}
                  </Text>
                  <Text style={{ fontSize: 7.5, color: "#94a3b8" }}>{edu.institution}</Text>
                  <Text style={{ fontSize: 7.5, color: "#64748b" }}>{edu.graduation_date}</Text>
                  {edu.gpa && (
                    <Text style={{ fontSize: 7.5, color: "#64748b" }}>GPA: {edu.gpa}</Text>
                  )}
                </View>
              ))}
            </>
          )}
        </View>

        {/* Main */}
        <View style={twoColS.main}>
          {r.summary && <Text style={twoColS.summary}>{r.summary}</Text>}

          {r.experience?.length > 0 && (
            <TwoColSection label="Experience">
              {r.experience.map((exp, i) => (
                <View key={i} style={{ marginBottom: 8 }} wrap={false}>
                  <View style={twoColS.entryRow}>
                    <View style={{ flex: 1, marginRight: 6 }}>
                      <Text style={twoColS.role}>{exp.title}</Text>
                      <Text style={twoColS.co}>
                        {exp.company}
                        {exp.location ? `, ${exp.location}` : ""}
                      </Text>
                    </View>
                    <Text style={twoColS.date}>
                      {exp.start_date} – {exp.end_date}
                    </Text>
                  </View>
                  {exp.bullets?.length > 0 && (
                    <Bullets
                      bullets={exp.bullets}
                      dotStyle={{ fontSize: 8.5, color: "#94a3b8" }}
                      textStyle={{ fontSize: 8.5, color: "#334155" }}
                      indent={6}
                    />
                  )}
                </View>
              ))}
            </TwoColSection>
          )}

          {r.projects && r.projects.length > 0 && (
            <TwoColSection label="Projects">
              {r.projects!.map((p, i) => (
                <View key={i} style={{ marginBottom: 5 }} wrap={false}>
                  <Text style={twoColS.role}>{p.name}</Text>
                  {p.technologies?.length > 0 && (
                    <Text style={{ fontSize: 7.5, color: "#94a3b8" }}>
                      {p.technologies.join(" · ")}
                    </Text>
                  )}
                  <Text style={{ fontSize: 8.5, color: "#475569" }}>{p.description}</Text>
                </View>
              ))}
            </TwoColSection>
          )}
        </View>
      </Page>
    </Document>
  );
}

// ─── ATS Optimized ───────────────────────────────────────────────────────────

const atsS = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: "#000000", padding: "15mm 20mm 12mm" },
  name: { fontFamily: "Helvetica-Bold", fontSize: 18, color: "#000000", marginBottom: 3 },
  contactRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  contactText: { fontSize: 9, color: "#000000" },
  sep: { fontSize: 9, color: "#666666", marginHorizontal: 5 },
  rule: { borderBottomWidth: 1, borderBottomColor: "#000000", marginBottom: 5 },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    textTransform: "uppercase",
    borderBottomWidth: 1,
    borderBottomColor: "#cccccc",
    paddingBottom: 2,
    marginTop: 9,
    marginBottom: 4,
  },
  entryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  entrySub: { fontSize: 9.5, color: "#333333" },
  entryDate: { fontSize: 9, color: "#333333", textAlign: "right" },
  summary: { fontSize: 9.5, lineHeight: 1.4 },
  skillCat: { fontFamily: "Helvetica-Bold", fontSize: 9.5 },
  skillVal: { fontSize: 9.5 },
});

function AtsSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <Text style={atsS.h2}>{label}</Text>
      {children}
    </>
  );
}

function AtsOptimizedDoc({ resume: r }: { resume: ResumeData }) {
  const c = r.contact;
  const parts = [c.email, c.phone, c.location].filter(Boolean) as string[];
  const linkParts = [c.linkedin, c.github, c.portfolio, c.website].filter(Boolean) as string[];
  const allParts = [...parts, ...linkParts];

  return (
    <Document>
      <Page size="A4" style={atsS.page}>
        <Text style={atsS.name}>{c.full_name}</Text>

        <View style={atsS.contactRow}>
          {allParts.map((p, i) => {
            const parsed = parseField(p);
            return (
              <React.Fragment key={i}>
                {i > 0 && <Text style={atsS.sep}>|</Text>}
                <Text style={atsS.contactText}>{parsed?.display ?? p}</Text>
              </React.Fragment>
            );
          })}
        </View>

        <View style={atsS.rule} />

        {r.summary && (
          <AtsSection label="Summary">
            <Text style={atsS.summary}>{r.summary}</Text>
          </AtsSection>
        )}

        {r.experience?.length > 0 && (
          <AtsSection label="Experience">
            {r.experience.map((exp, i) => (
              <View key={i} style={{ marginBottom: 7 }} wrap={false}>
                <View style={atsS.entryRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={atsS.entryTitle}>{exp.title}</Text>
                    <Text style={atsS.entrySub}>
                      {exp.company}
                      {exp.location ? `, ${exp.location}` : ""}
                    </Text>
                  </View>
                  <Text style={atsS.entryDate}>
                    {exp.start_date} – {exp.end_date}
                  </Text>
                </View>
                {exp.bullets?.length > 0 && (
                  <Bullets
                    bullets={exp.bullets}
                    dotStyle={{ fontSize: 9.5 }}
                    textStyle={{ fontSize: 9.5 }}
                  />
                )}
              </View>
            ))}
          </AtsSection>
        )}

        {r.education?.length > 0 && (
          <AtsSection label="Education">
            {r.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 6 }} wrap={false}>
                <View style={atsS.entryRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={atsS.entryTitle}>{edu.degree}</Text>
                    <Text style={atsS.entrySub}>
                      {edu.institution}
                      {edu.location ? `, ${edu.location}` : ""}
                    </Text>
                  </View>
                  <Text style={atsS.entryDate}>{edu.graduation_date}</Text>
                </View>
                {edu.gpa && (
                  <Text style={{ fontSize: 9, color: "#333333" }}>GPA: {edu.gpa}</Text>
                )}
              </View>
            ))}
          </AtsSection>
        )}

        {r.skills && Object.keys(r.skills).length > 0 && (
          <AtsSection label="Skills">
            {Object.entries(r.skills).map(([cat, vals], i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
                <Text style={atsS.skillCat}>{cat}: </Text>
                <Text style={{ flex: 1, ...atsS.skillVal }}>{vals.join(", ")}</Text>
              </View>
            ))}
          </AtsSection>
        )}

        {r.certifications && r.certifications.length > 0 && (
          <AtsSection label="Certifications">
            <Bullets
              bullets={r.certifications!.map(
                (c) => `${c.name} — ${c.issuer}${c.date ? ` (${c.date})` : ""}`
              )}
              dotStyle={{ fontSize: 9.5 }}
              textStyle={{ fontSize: 9.5 }}
            />
          </AtsSection>
        )}

        {r.projects && r.projects.length > 0 && (
          <AtsSection label="Projects">
            {r.projects!.map((p, i) => (
              <View key={i} style={{ marginBottom: 5 }} wrap={false}>
                <Text style={atsS.entryTitle}>{p.name}</Text>
                {p.technologies?.length > 0 && (
                  <Text style={{ fontSize: 9, color: "#333333" }}>
                    Technologies: {p.technologies.join(", ")}
                  </Text>
                )}
                <Text style={{ fontSize: 9.5 }}>{p.description}</Text>
              </View>
            ))}
          </AtsSection>
        )}
      </Page>
    </Document>
  );
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export function ResumeDocument({
  templateId,
  resume,
}: {
  templateId: string;
  resume: ResumeData;
}) {
  switch (templateId) {
    case "modern-minimal":
      return <ModernMinimalDoc resume={resume} />;
    case "bold-executive":
      return <BoldExecutiveDoc resume={resume} />;
    case "two-column-creative":
      return <TwoColumnCreativeDoc resume={resume} />;
    case "ats-optimized":
      return <AtsOptimizedDoc resume={resume} />;
    default:
      return <ClassicProfessionalDoc resume={resume} />;
  }
}
