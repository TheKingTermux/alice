const { resolve, reject } = require('promise')
const { fetchJson } = require('../utils/fetcher')

/**
 *
 * @param  {String} query
 *
 */

 const fdci = async (wall) => new Promise((resolve, reject) => {
     fetchJson('http://api.fdci.se/rep.php?gambar=' + wall)
        .then((result) => {
            const andwall = Math.floor(Math.random() * 41)
            resolve(result[andwall])
        })
        .catch((err) => {
            reject(err)
        })
 })

 /**
 *
 * @param  {String} 
 * @param  {String}
 * @param  {String}
 * 
 */

 const quote = async (quotes, author , type) => new Promise((resolve, reject) => {
     const q = encodeURIComponent(quotes)
     const a = encodeURIComponent(author)
     const t = encodeURIComponent(type)
     fetchJson('https://terhambar.com/aw/qts/?kata=' + q + '&author=' + a + '&tipe=' + t + '/')
        .then((res) => {
            resolve(res.result)
     })
        .catch((err) => {
             reject(err)
     })
     
 })

 /**
 *
 * @param  {String} query
 *
 */

 const sreddit = async (reddit) => new Promise((resolve, reject) => {
     fetchJson('https://meme-api.herokuapp.com/gimme/' + reddit + '/')
       .then((rest) => {
           resolve(rest.url)
    })
       .catch((errr) => {
           reject(errr)
       })
 })

module.exports = {
    fdci,
    quote,
    sreddit
}
