import { useState, useRef } from 'react'
import { FiEdit2, FiImage, FiInstagram, FiPlus, FiTrash2, FiVideo } from 'react-icons/fi'
import { categories } from '../data/portfolioData'
import { library } from '../data/library'

const sections = [
  ['gallery', 'Gallery', FiImage],
  ['instagram', 'Instagram', FiInstagram],
  ['reels', 'Reels', FiVideo]
]

export default function Media({ media, run }) {
  const [section, setSection] = useState('gallery')
  const [editor, setEditor] = useState(null)
  const container = useRef(null)
  const groups = library(media)
  const isReel = section === 'reels'
  const isInsta = section === 'instagram'
  const noun = isReel ? 'reel' : isInsta ? 'Instagram photo' : 'photo'
  const editing = editor?.id !== undefined

  function show(item) {
    setEditor(item)
    container.current.scrollIntoView({ block: 'start' })
  }

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (await run('upload', { form, editId: editor.id })) show(null)
  }

  return <div ref={container} className="media-library space-y-5">
    <div className="media-bar">
      <div className="section-switch">
        {sections.map(([key, label, Icon]) => (
          <button key={key} aria-pressed={section === key} onClick={() => {
            setSection(key)
            setEditor(null)
          }}><Icon/> {label} <span>{groups[key].length}</span></button>
        ))}
      </div>
      {!editor && <button className="primary" onClick={() => show({})}><FiPlus/> Add {noun}</button>}
    </div>
    {isInsta && <p className="text-sm">These tiles appear in “Follow My Journey” on the website. Each can link to an Instagram post or reel.</p>}
    {editor && <form key={editor.id || 'new'} className="panel fields" onSubmit={submit}>
      <h3>{editing ? 'Edit' : 'Add'} {noun}</h3>
      {editing && <div>
        {isReel ? <video className="rounded-lg max-h-60" controls playsInline preload="none" src={editor.video} poster={editor.thumbnail}/>
          : <img className="rounded-lg max-h-56" alt={editor.title} src={editor.image}/>}
        <p className="mt-2 text-sm">Leave file fields empty to keep the current media.</p>
      </div>}
      {section === 'gallery' ? <label>Collection<select name="category" defaultValue={editor.category}>
        {categories.slice(1).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select></label> : <input type="hidden" name="category" value={isReel ? 'reel' : 'instagram'}/>}
      <label>Title<input name="title" defaultValue={editor.title} required maxLength="70" pattern=".*\S.*"/></label>
      {isInsta && <label>Instagram link (optional)
        <input name="link" type="url" maxLength="500" defaultValue={editor.link} placeholder="https://www.instagram.com/p/…"/>
      </label>}
      <label>{editing ? 'Replace ' : ''}{isReel ? 'cover photo' : 'photo'}
        <input name="photo" type="file" accept="image/png,image/jpeg,image/webp" required={!editing}/>
      </label>
      {isReel && <label>{editing ? 'Replace video' : 'Video'} (MP4 up to 15 MB)
        <input type="file" name="video" accept="video/mp4" required={!editing}/>
      </label>}
      <div className="flex items-center gap-5 flex-wrap">
        <button className="primary">{editing ? 'Save changes' : 'Publish to website'}</button>
        <button type="button" onClick={() => show(null)}>Cancel</button>
      </div>
    </form>}
    {!editor && !groups[section].length && <p className="panel">No items in this section yet.</p>}
    {!editor && <div className="media-grid">
      {groups[section].map(item => <article key={item.id}>
        <img loading="lazy" src={item.image || item.thumbnail} alt={item.title}/>
        <div>
          <small>{categories.find(c => c.id === item.category)?.label || (isReel ? 'Reel' : 'Instagram')}</small>
          <h4>{item.title}</h4>
        </div>
        <footer>
          <button onClick={() => show(item)}><FiEdit2/> Edit</button>
          <button onClick={() => {
            if (window.confirm('Delete “' + item.title + '” from the website’s ' + section + ' section?')) {
              run('removeMedia', { id: item.id })
            }
          }}><FiTrash2/> Delete</button>
        </footer>
      </article>)}
    </div>}
  </div>
}
