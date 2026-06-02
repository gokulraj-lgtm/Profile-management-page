(function(){
  const STORAGE_KEY = 'profiles_v1'
  const form = document.getElementById('profileForm')
  const profilesList = document.getElementById('profilesList')
  const clearBtn = document.getElementById('clearBtn')
  const profileId = document.getElementById('profileId')
  const avatarFileEl = document.getElementById('avatarFile')

  function loadProfiles(){
    try{
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    }catch(e){
      console.error('Failed to parse profiles', e)
      return []
    }
  }

  function saveProfiles(list){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  }

  function render(){
    const profiles = loadProfiles()
    profilesList.innerHTML = ''
    if(profiles.length === 0){
      const el = document.createElement('div')
      el.className = 'no-profiles'
      el.textContent = 'No profiles saved yet.'
      profilesList.appendChild(el)
      return
    }

    profiles.forEach(p=>{
      const card = document.createElement('div')
      card.className = 'card'

      if(p.avatar){
        const img = document.createElement('img')
        img.src = p.avatar
        img.alt = p.name || 'avatar'
        card.appendChild(img)
      }

      const h3 = document.createElement('h3')
      h3.textContent = p.name || '(no name)'
      card.appendChild(h3)

      const em = document.createElement('p')
      em.innerHTML = `<strong>${p.email || ''}</strong>`
      card.appendChild(em)

      if(p.bio){
        const bio = document.createElement('p')
        bio.textContent = p.bio
        card.appendChild(bio)
      }

      const actions = document.createElement('div')
      actions.className = 'actions'

      const editBtn = document.createElement('button')
      editBtn.className = 'small'
      editBtn.textContent = 'Edit'
      editBtn.addEventListener('click',()=>{
        populateForm(p)
      })

      const delBtn = document.createElement('button')
      delBtn.className = 'small danger'
      delBtn.textContent = 'Delete'
      delBtn.addEventListener('click',()=>{
        if(!confirm('Delete this profile?')) return
        const remaining = loadProfiles().filter(x=>x.id!==p.id)
        saveProfiles(remaining)
        render()
      })

      actions.appendChild(editBtn)
      actions.appendChild(delBtn)
      card.appendChild(actions)

      profilesList.appendChild(card)
    })
  }

  function populateForm(p){
    profileId.value = p.id
    document.getElementById('name').value = p.name || ''
    document.getElementById('email').value = p.email || ''
    document.getElementById('avatar').value = p.avatar || ''
    document.getElementById('bio').value = p.bio || ''
    window.scrollTo({top:0,behavior:'smooth'})
  }

  function continueSave(id,name,email,avatar,bio){
    const profiles = loadProfiles()
    const existingIndex = profiles.findIndex(p=>p.id===id)
    const profile = {id,name,email,avatar,bio}
    if(existingIndex>=0){
      profiles[existingIndex] = profile
    }else{
      profiles.unshift(profile)
    }
    saveProfiles(profiles)
    form.reset()
    profileId.value = ''
    if(avatarFileEl) avatarFileEl.value = ''
    render()
  }

  form.addEventListener('submit',e=>{
    e.preventDefault()
    const id = profileId.value || String(Date.now())
    const name = document.getElementById('name').value.trim()
    const email = document.getElementById('email').value.trim()
    const avatarInputVal = document.getElementById('avatar').value.trim()
    const bio = document.getElementById('bio').value.trim()

    if(!name || !email){
      alert('Please provide name and email')
      return
    }

    if(avatarFileEl && avatarFileEl.files && avatarFileEl.files[0]){
      const file = avatarFileEl.files[0]
      const reader = new FileReader()
      reader.onload = function(){
        const avatarData = reader.result
        continueSave(id,name,email,avatarData,bio)
      }
      reader.readAsDataURL(file)
    }else{
      continueSave(id,name,email,avatarInputVal,bio)
    }
  })

  clearBtn.addEventListener('click',()=>{
    form.reset()
    profileId.value = ''
  })

  // initial render
  render()
})();