import React, { createContext, useEffect, useState } from 'react';

const StudentContext = createContext();

export function StudentProvider({ children }) {
  const [students, setStudents] = useState(() => {
    try {
      const raw = localStorage.getItem('students');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [currentStudent, setCurrentStudent] = useState(() => {
    try {
      const raw = localStorage.getItem('currentStudent');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('students', JSON.stringify(students));
    } catch (e) { }
  }, [students]);

  useEffect(() => {
    try {
      if (currentStudent) localStorage.setItem('currentStudent', JSON.stringify(currentStudent));
      else localStorage.removeItem('currentStudent');
    } catch (e) { }
  }, [currentStudent]);

  function registerAndLogin({ roll, name, email, password }) {
    const exists = students.some((s) => s.roll === roll);
    if (exists) return { ok: false, error: 'Roll number already registered' };
    const student = { roll, name, email: email || '', password };
    setStudents((prev) => [...prev, student]);
    setCurrentStudent(student);
    return { ok: true };
  }

  function loginStudent(roll, password) {
    const found = students.find((s) => s.roll === roll && s.password === password);
    if (found) {
      setCurrentStudent(found);
      return { ok: true };
    }
    return { ok: false, error: 'Invalid credentials' };
  }

  function findStudentByRoll(roll) {
    return students.find((s) => s.roll === roll);
  }

  function updateStudentData(roll, updates) {
    setStudents((prev) =>
      prev.map((s) => (s.roll === roll ? { ...s, ...updates } : s))
    );
    // If the currently logged in student is the one being updated, update session too
    if (currentStudent && currentStudent.roll === roll) {
      setCurrentStudent((prev) => ({ ...prev, ...updates }));
    }
    return { ok: true };
  }

  function logoutStudent() {
    setCurrentStudent(null);
  }

  return (
    <StudentContext.Provider value={{ students, currentStudent, registerAndLogin, loginStudent, logoutStudent, findStudentByRoll, updateStudentData }}>
      {children}
    </StudentContext.Provider>
  );
}

export default StudentContext;
