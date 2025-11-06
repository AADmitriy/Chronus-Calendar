const a = '    happy new\nYeat'
const r = a.trim().split(/\s+/);
console.log(r)
const searchKeys = ['po.title', 'po.content', 'u.full_name', 'com.content', 'cat.description']
const res = []
for (const key of searchKeys) {
    const row = []
    for (const word of r) {
        row.push(` ${key} like '%${word}%' `)
    }
    res.push(row.join(' AND '))
}

const where = ` WHERE (${res.join(') OR (')})`

console.log(where)