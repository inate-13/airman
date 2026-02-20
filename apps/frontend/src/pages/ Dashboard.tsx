import { useEffect, useState } from 'react';
import api from '../api';

export default function Dashboard() {
  const [courses, setCourses] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const token = localStorage.getItem('token');

  const fetchCourses = async () => {
    const res = await api.get('/learning/courses', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setCourses(res.data);
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const createCourse = async () => {
    await api.post(
      '/learning/courses',
      { title, description },
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    setTitle('');
    setDescription('');
    fetchCourses();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>

      <h3>Create Course</h3>
      <input
        placeholder="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
      />
      <input
        placeholder="Description"
        value={description}
        onChange={e => setDescription(e.target.value)}
      />
      <button onClick={createCourse}>Create</button>

      <h3>Courses</h3>
      {courses.map(c => (
        <div key={c.id}>{c.title}</div>
      ))}
    </div>
  );
}