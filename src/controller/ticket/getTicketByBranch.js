const query = require("../../db/connection");
const getBranchList = require("../branch/getBranches");
const writeToLog = require("../../logger");

async function processBranch(branch, branchTicketsArray) {
  const { F_ID: branchId, F_NAME: branchName, ONN: branchOnline, children } = branch;

  const branchTickets = {
    INSERVICE: [],
    NEW: [],
    MISSED: [],
    COMPLETED: [],
    DELAYED: [],
    ALARM: [],
    online: branchOnline,
    branchId
  };

  // Обработка вложенных детей (рекурсивно)
  for (const child of children) {
    const childName = child.F_NAME;
    const childResult = await processBranch(child, branchTicketsArray);
    branchTickets[childName] = childResult;
  }

  // Получаем данные из БД
  const rows = await query(
    `SELECT * FROM facts WHERE idbranch = ${branchId} and state <> 'ZOMBIE' and state <> 'MISSED'`
  );

  for (const row of rows) {
    const { state, waitover, servover, rating } = row;
    if (!branchTickets[state]) {
      branchTickets[state] = [];
    }
    branchTickets[state].push(row);

    if (
      servover == "true" ||
      waitover == "true" ||
      rating == "1" ||
      rating == "2"
    ) {
      branchTickets.ALARM.push(row);
    }
  }

  // Добавляем только верхнеуровневую ветку в итоговый массив
  if (branchTicketsArray && branch.F_PARENT_ID == null) {
    branchTicketsArray[branchName] = branchTickets;
  }

  return branchTickets;
}


function buildBranchObject(branch, branchTickets) {
  const { F_NAME: branchName, F_ID: branchId, ONN: branchOnline, children = [] } = branch;

  const thisBranchTickets = branchTickets[branchName] || {
    INSERVICE: [],
    NEW: [],
    MISSED: [],
    COMPLETED: [],
    DELAYED: [],
    ALARM: [],
  };

  // Рекурсивно обрабатываем всех детей один раз
  const childrenData = children.map((child) => buildBranchObject(child, thisBranchTickets));

  // Начальные значения — собственные билеты текущей ветки
  const stateTickets = {
    INSERVICE: thisBranchTickets.INSERVICE.length,
    NEW: thisBranchTickets.NEW.length,
    MISSED: thisBranchTickets.MISSED.length,
    COMPLETED: thisBranchTickets.COMPLETED.length,
    DELAYED: thisBranchTickets.DELAYED.length,
    ALARM: thisBranchTickets.ALARM.length
  };

  // Прибавляем данные всех потомков
  for (const childData of childrenData) {
    for (const key in stateTickets) {
      stateTickets[key] += childData.stateTickets[key] || 0;
    }
  }

  return {
    branchName,
    branchId,
    online: branchOnline,
    stateTickets,
    children: childrenData // ✅ используем уже посчитанные дочерние данные
  };
}




const getBranchTickets = async (login,branch_id) => {
  try {
    const branches = await getBranchList(login,branch_id);

    const branchTicketsArray = {};
    await Promise.all(
      branches.map((branch) => processBranch(branch, branchTicketsArray))
    );

    const branchObject = branches.map((branch) => buildBranchObject(branch, branchTicketsArray));
    return branchObject;
  } catch (err) {
    console.error(err);
    // throw err; // Propagate the error
  }
};

module.exports = getBranchTickets;
