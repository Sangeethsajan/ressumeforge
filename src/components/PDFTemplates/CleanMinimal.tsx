import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { ResumeData, TemplateProfile } from '@/lib/types';

// Register standard fonts
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKIGJYt61SQlNxkHw.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/helveticaneue/v70/1Ptsg8zYS_SKIGJYt61SQlNxkHw.ttf', fontWeight: 'bold' }
  ]
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.4,
    color: '#333333',
  },
  header: {
    marginBottom: 15,
    textAlign: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#111111',
  },
  contact: {
    fontSize: 9,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    color: '#666666',
  },
  contactItem: {
    marginHorizontal: 5,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#111111',
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    borderBottomStyle: 'solid',
    paddingBottom: 2,
    marginBottom: 6,
  },
  summary: {
    marginBottom: 10,
  },
  itemContainer: {
    marginBottom: 8,
  },
  itemHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  itemTitleContainer: {
    flex: 1,
  },
  companyTitle: {
    fontWeight: 'bold',
    color: '#111111',
    fontSize: 11,
  },
  jobTitle: {
    fontStyle: 'italic',
    color: '#444444',
  },
  itemDateLocation: {
    textAlign: 'right',
    fontSize: 9,
    color: '#666666',
    flexShrink: 0,
    marginLeft: 10,
  },
  bulletList: {
    marginLeft: 10,
  },
  bulletItem: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 2,
  },
  bulletText: {
    flex: 1,
  },
  bulletPoint: {
    width: 10,
    fontSize: 10,
  },
  skillsCategory: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 3,
  },
  skillName: {
    fontWeight: 'bold',
    width: 100,
    color: '#111111',
  },
  skillValues: {
    flex: 1,
  }
});

export const CleanMinimalPDF = ({ resume, templateProfile }: { resume: ResumeData, templateProfile?: TemplateProfile }) => {
  const sectionOrder = templateProfile?.section_order || ["contact", "summary", "experience", "education", "skills", "projects"];
  
  const dynPageStyle = { ...styles.page, fontSize: templateProfile?.font_size_body || 10, lineHeight: templateProfile?.line_spacing || 1.4 };
  const dynNameStyle = { ...styles.name, fontSize: templateProfile?.font_size_name || 20 };
  const dynSectionTitle = { ...styles.sectionTitle, fontSize: templateProfile?.font_size_header || 12 };

  return (
    <Document>
      <Page size="A4" style={dynPageStyle}>
        {sectionOrder.map((sectionNameStr, idx) => {
          const sectionName = sectionNameStr.toLowerCase();

          if (sectionName.includes("contact") || sectionName.includes("header") || sectionName.includes("name")) {
            return (
              <View key={idx} style={styles.header}>
                <Text style={dynNameStyle}>{resume.contact.full_name}</Text>
                <View style={styles.contact}>
                  <Text style={styles.contactItem}>{resume.contact.email}</Text>
                  {resume.contact.phone && <Text style={styles.contactItem}>| {resume.contact.phone}</Text>}
                  {resume.contact.location && <Text style={styles.contactItem}>| {resume.contact.location}</Text>}
                  {resume.contact.linkedin && <Text style={styles.contactItem}>| {resume.contact.linkedin}</Text>}
                  {resume.contact.github && <Text style={styles.contactItem}>| {resume.contact.github}</Text>}
                  {resume.contact.portfolio && <Text style={styles.contactItem}>| {resume.contact.portfolio}</Text>}
                </View>
              </View>
            );
          }

          if (sectionName.includes("summary") && resume.summary) {
            return (
              <View key={idx} style={styles.section}>
                <Text style={dynSectionTitle}>Professional Summary</Text>
                <Text style={styles.summary}>{resume.summary}</Text>
              </View>
            );
          }

          if (sectionName.includes("experience") && resume.experience && resume.experience.length > 0) {
            return (
              <View key={idx} style={styles.section}>
                <Text style={dynSectionTitle}>Experience</Text>
                {resume.experience.map((exp, i) => (
                  <View key={i} style={styles.itemContainer}>
                    <View style={styles.itemHeader}>
                      <View style={styles.itemTitleContainer}>
                        <Text style={styles.companyTitle}>{exp.company}</Text>
                        <Text style={styles.jobTitle}>{exp.title}</Text>
                      </View>
                      <View style={styles.itemDateLocation}>
                        <Text>{exp.start_date} - {exp.end_date}</Text>
                        {exp.location && <Text>{exp.location}</Text>}
                      </View>
                    </View>
                    <View style={styles.bulletList}>
                      {exp.bullets.map((bullet, j) => (
                        <View key={j} style={styles.bulletItem}>
                          <Text style={styles.bulletPoint}>•</Text>
                          <Text style={styles.bulletText}>{bullet}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            );
          }

          if (sectionName.includes("education") && resume.education && resume.education.length > 0) {
            return (
              <View key={idx} style={styles.section}>
                <Text style={dynSectionTitle}>Education</Text>
                {resume.education.map((edu, i) => (
                  <View key={i} style={styles.itemContainer}>
                    <View style={styles.itemHeader}>
                      <View style={styles.itemTitleContainer}>
                        <Text style={styles.companyTitle}>{edu.institution}</Text>
                        <Text style={styles.jobTitle}>
                          {edu.degree} {edu.gpa ? `(GPA: ${edu.gpa})` : ''}
                        </Text>
                      </View>
                      <View style={styles.itemDateLocation}>
                        <Text>{edu.graduation_date}</Text>
                        {edu.location && <Text>{edu.location}</Text>}
                      </View>
                    </View>
                    {edu.highlights && edu.highlights.length > 0 && (
                      <View style={styles.bulletList}>
                        {edu.highlights.map((highlight, j) => (
                          <View key={j} style={styles.bulletItem}>
                            <Text style={styles.bulletPoint}>•</Text>
                            <Text style={styles.bulletText}>{highlight}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            );
          }

          if (sectionName.includes("skills") && resume.skills && Object.keys(resume.skills).length > 0) {
            return (
              <View key={idx} style={styles.section}>
                <Text style={dynSectionTitle}>Skills</Text>
                {Object.entries(resume.skills).map(([category, skillsArray], i) => (
                  <View key={i} style={styles.skillsCategory}>
                     <Text style={styles.skillName}>{category}:</Text>
                     <Text style={styles.skillValues}>{skillsArray.join(', ')}</Text>
                  </View>
                ))}
              </View>
            );
          }

          if (sectionName.includes("project") && resume.projects && resume.projects.length > 0) {
            return (
              <View key={idx} style={styles.section}>
                <Text style={dynSectionTitle}>Projects</Text>
                {resume.projects.map((project, i) => (
                  <View key={i} style={styles.itemContainer}>
                    <View style={styles.itemHeader}>
                      <View style={styles.itemTitleContainer}>
                        <Text style={styles.companyTitle}>
                          {project.name}
                          {project.url && <Text style={{ fontStyle: 'italic', fontWeight: 'normal', fontSize: 9, color: '#666' }}> - {project.url}</Text>}
                        </Text>
                        <Text style={styles.jobTitle}>{project.technologies.join(', ')}</Text>
                      </View>
                    </View>
                    <View style={styles.bulletList}>
                      <View style={styles.bulletItem}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.bulletText}>{project.description}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            );
          }

          return null;
        })}
      </Page>
    </Document>
  );
};

export default CleanMinimalPDF;
