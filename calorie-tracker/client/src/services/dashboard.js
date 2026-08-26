import API from './api'

const today = () => API.get('/dashboard/today')
const weekly = () => API.get('/dashboard/weekly')

export default { today, weekly }
