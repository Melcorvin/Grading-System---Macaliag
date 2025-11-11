import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image } from '@react-pdf/renderer';

// 🌌 Enhanced Cyber Dark Theme Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    backgroundColor: '#0a0a0a',
    color: '#e2e8f0',
    position: 'relative',
  },
  backgroundOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(180deg, #1a1a2e 0%, #0a0a0a 100%)',
    opacity: 0.9,
    top: 0,
    left: 0,
  },
  headerContainer: {
    borderBottomWidth: 2,
    borderBottomColor: '#6366f1',
    marginBottom: 30,
    paddingBottom: 15,
    textAlign: 'center',
    backgroundColor: '#1a1a2e',
    padding: 20,
    borderRadius: 8,
  },
  title: {
    fontSize: 28,
    color: '#60a5fa',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 5,
    letterSpacing: 1,
  },
  glowAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#60a5fa',
  },
  section: {
    marginBottom: 25,
    padding: 15,
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#6366f1',
    position: 'relative',
  },
  sectionGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#a78bfa',
  },
  header: {
    fontSize: 14,
    marginBottom: 12,
    color: '#a78bfa',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#6366f1',
    paddingBottom: 6,
    letterSpacing: 1,
  },
  text: {
    fontSize: 11,
    color: '#cbd5e1',
    lineHeight: 1.6,
  },
  table: {
    display: 'table',
    width: '100%',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 8,
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#3730a3',
    color: '#f8fafc',
    fontWeight: 'bold',
    borderBottomWidth: 2,
    borderBottomColor: '#6366f1',
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableRowAlt: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableCell: {
    flex: 1,
    padding: 8,
    fontSize: 10,
    borderRightWidth: 1,
    borderRightColor: '#334155',
    color: '#f1f5f9',
  },
  tableCellHeader: {
    flex: 1,
    padding: 8,
    fontSize: 10,
    borderRightWidth: 1,
    borderRightColor: '#6366f1',
    color: '#f8fafc',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 25,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
    color: '#64748b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
  },
  badge: {
    backgroundColor: '#3730a3',
    color: '#a78bfa',
    padding: 4,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: 'bold',
  },
  accentBar: {
    height: 3,
    backgroundColor: '#60a5fa',
    marginBottom: 15,
  },
});

// 🧮 Compute average safely
const computeAverage = (s) => {
  const nums = [s.prelim, s.midterm, s.semifinal, s.final]
    .map((n) => parseFloat(n))
    .filter((n) => !isNaN(n));
  if (!nums.length) return "-";
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  return avg.toFixed(2);
};

export const GradeReport = ({ subject, students = [], report, backgroundImage }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Background overlay */}
      <View style={styles.backgroundOverlay}></View>

      {/* Accent bar */}
      <View style={styles.accentBar}></View>

      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.glowAccent}></View>
        <Text style={styles.title}>
          {subject?.subject_name ? `${subject.subject_name}` : 'GRADE REPORT'}
        </Text>
        <Text style={styles.subtitle}> ACADEMIC PERFORMANCE OVERVIEW</Text>
        {subject?.subject_code && (
          <Text style={{ ...styles.subtitle, marginTop: 8, color: '#60a5fa' }}>
            CODE: {subject.subject_code}
          </Text>
        )}
      </View>

      {/* Summary Section */}
      <View style={styles.section}>
        <View style={styles.sectionGlow}></View>
        <Text style={styles.header}> AI ANALYSIS SUMMARY</Text>
        <Text style={styles.text}>
          {typeof report === 'string' ? report : report?.summary || "No analysis available."}
        </Text>
      </View>

      {/* Grades Table */}
      <View style={styles.section}>
        <View style={styles.sectionGlow}></View>
        <Text style={styles.header}> STUDENT GRADES</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCellHeader}>Student</Text>
            <Text style={styles.tableCellHeader}>Prelim</Text>
            <Text style={styles.tableCellHeader}>Midterm</Text>
            <Text style={styles.tableCellHeader}>Semifinal</Text>
            <Text style={styles.tableCellHeader}>Final</Text>
            <Text style={styles.tableCellHeader}>Average</Text>
          </View>

          {students.map((s, i) => (
            <View
              key={i}
              style={i % 2 === 0 ? styles.tableRow : styles.tableRowAlt}
            >
              <Text style={styles.tableCell}>
                {`${s.first_name || ''} ${s.last_name || ''}`.trim() ||
                  s.student_number ||
                  '-'}
              </Text>
              <Text style={styles.tableCell}>{s.prelim || '-'}</Text>
              <Text style={styles.tableCell}>{s.midterm || '-'}</Text>
              <Text style={styles.tableCell}>{s.semifinal || '-'}</Text>
              <Text style={styles.tableCell}>{s.final || '-'}</Text>
              <Text style={{ ...styles.tableCell, color: '#a78bfa', fontWeight: 'bold' }}>
                {computeAverage(s)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>
        © {new Date().getFullYear()} Academic Report — Generated by Melcorvin Chua Macaliag {new Date().toLocaleDateString()}
      </Text>
    </Page>
  </Document>
);