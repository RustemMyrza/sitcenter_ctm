const query = require("../../db/connection");
const getbranches = require("../branch/getBranches");

const createUserByBranch = async (login, pass, branches) => {
  // const branches = await getbranches("admin");
  const sql =
    "Insert into users(login, password, id_branch, ins_date) values(?,?,?,?)";

  const currentDate = new Date();
  const formattedDate = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')} ${String(
    currentDate.getHours()
  ).padStart(2, '0')}:${String(currentDate.getMinutes()).padStart(2, '0')}:${String(
    currentDate.getSeconds()
  ).padStart(2, '0')}`;

  const insSql = await query(sql, [
    login,
    pass,
    branches,
    formattedDate,
  ]);
  console.log(insSql);
};

module.exports = createUserByBranch;