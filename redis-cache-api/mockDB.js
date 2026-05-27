const users = {
  1: { id: 1, name: "Vikrant", role: "Developer" },
  2: { id: 2, name: "Aman", role: "Designer" },
  3: { id: 3, name: "Sara", role: "Manager" }
};

function getUserById(id){
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('DB HIT');

            resolve(users[id] || null);
        }, 3000);
    });
}

module.exports = {getUserById};