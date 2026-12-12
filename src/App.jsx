
import { useEffect, useState } from 'react'
import './App.css'

// Deployed Render API
const API_URL = 'https://assignment-9-blog-app.onrender.com/blogs'

function App() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    content: '',
    image: '',
    video: ''
  })

  // Load blogs when the application starts
  useEffect(() => {
    let ignore = false

    async function loadBlogs() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Failed to fetch blogs')
        }

        const data = await response.json()

        if (!ignore) {
          setBlogs(data)
          setError('')
        }
      } catch {
        if (!ignore) {
          setError('Unable to load blogs. Please check your server.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadBlogs()

    return () => {
      ignore = true
    }
  }, [])

  // Fetch blogs again after adding, editing or deleting
  const fetchBlogs = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Failed to fetch blogs')
      }

      const data = await response.json()
      setBlogs(data)
      setError('')
    } catch {
      setError('Unable to load blogs. Please check your server.')
    } finally {
      setLoading(false)
    }
  }

  // Calculate word count
  const wordCount = form.content.trim()
    ? form.content.trim().split(/\s+/).length
    : 0

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target

    if (
      name === 'content' &&
      value.trim() &&
      value.trim().split(/\s+/).length > 1000
    ) {
      return
    }

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Reset form
  const resetForm = () => {
    setForm({
      title: '',
      content: '',
      image: '',
      video: ''
    })

    setEditingId(null)
  }

  // Add or update blog
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title.trim() || !form.content.trim()) {
      alert('Please enter a title and blog content.')
      return
    }

    if (wordCount > 1000) {
      alert('Blog content cannot exceed 1000 words.')
      return
    }

    try {
      const existingBlog = blogs.find(
        (blog) => String(blog.id) === String(editingId)
      )

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...form,
            title: form.title.trim(),
            content: form.content.trim(),
            createdAt: existingBlog?.createdAt || new Date().toISOString()
          })
        }
      )

      if (!response.ok) {
        throw new Error('Unable to save blog')
      }

      alert(
        editingId
          ? 'Blog updated successfully!'
          : 'Blog published successfully!'
      )

      resetForm()
      await fetchBlogs()
    } catch {
      alert('Something went wrong while saving the blog.')
    }
  }

  // Edit blog
  const handleEdit = (blog) => {
    setForm({
      title: blog.title || '',
      content: blog.content || '',
      image: blog.image || '',
      video: blog.video || ''
    })

    setEditingId(blog.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Delete blog
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this blog?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Unable to delete blog')
      }

      await fetchBlogs()
    } catch {
      alert('Something went wrong while deleting the blog.')
    }
  }

  // Search blogs
  const filteredBlogs = blogs.filter((blog) => {
    const title = (blog.title || '').toLowerCase()
    const content = (blog.content || '').toLowerCase()
    const searchText = search.toLowerCase()

    return (
      title.includes(searchText) ||
      content.includes(searchText)
    )
  })

  return (
    <div className="app">

      <header className="header">
        <h1>My Blog Space</h1>
        <p>Share your thoughts. Express your stories.</p>
      </header>

      <main className="container">

        <section className="form-section">
          <h2>{editingId ? 'Edit Your Blog' : 'Create a New Blog'}</h2>

          <form onSubmit={handleSubmit}>

            <label>Blog Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter your blog title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <label>Blog Content</label>
            <textarea
              name="content"
              placeholder="Write your story here..."
              value={form.content}
              onChange={handleChange}
              rows="7"
              required
            />

            <p className="word-count">
              {wordCount} / 1000 words
            </p>

            <label>Image URL (Optional)</label>
            <input
              type="url"
              name="image"
              placeholder="Paste an image URL"
              value={form.image}
              onChange={handleChange}
            />

            <label>Video URL (Optional)</label>
            <input
              type="url"
              name="video"
              placeholder="Paste a video URL"
              value={form.video}
              onChange={handleChange}
            />

            <div className="form-buttons">
              <button type="submit">
                {editingId ? 'Update Blog' : 'Publish Blog'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </section>

        <section className="blogs-section">
          <h2>Explore Blogs</h2>

          <input
            type="search"
            className="search-input"
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading && <p>Loading blogs...</p>}

          {error && (
            <div className="error-message">
              {error}
              <button onClick={fetchBlogs}>Try Again</button>
            </div>
          )}

          {!loading && !error && filteredBlogs.length === 0 && (
            <p className="empty-message">
              {search
                ? 'No matching blogs found.'
                : 'No blogs yet. Create your first blog!'}
            </p>
          )}

          <div className="blog-grid">

            {!loading && !error && filteredBlogs.map((blog) => (
              <article className="blog-card" key={blog.id}>

                {blog.image && (
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="blog-image"
                  />
                )}

                <div className="blog-content">

                  <h3>{blog.title}</h3>

                  <p className="blog-date">
                    {blog.createdAt
                      ? new Date(blog.createdAt).toLocaleDateString()
                      : ''}
                  </p>

                  <p className="blog-text">{blog.content}</p>

                  {blog.video && (
                    <p>
                      <a
                        href={blog.video}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Watch Video
                      </a>
                    </p>
                  )}

                  <div className="blog-actions">

                    <button onClick={() => handleEdit(blog)}>
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(blog.id)}
                    >
                      Delete
                    </button>

                  </div>
                </div>
              </article>
            ))}

          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 My Blog Space | Built with React</p>
      </footer>

    </div>
  )
}

export default App
