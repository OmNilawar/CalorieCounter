import API from './api'

const register = (name, email, password) => API.post('/auth/register', { name, email, password })
const login = (email, password) => API.post('/auth/login', { email, password })
const me = () => API.get('/auth/me')

export default { register, login, me }
