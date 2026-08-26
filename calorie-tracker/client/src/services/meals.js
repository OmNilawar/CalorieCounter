import API from './api'

const list = () => API.get('/meals')
const get = id => API.get(`/meals/${id}`)
const remove = id => API.delete(`/meals/${id}`)

export default { list, get, remove }
