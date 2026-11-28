export type Extra = { when: string; diff?: string; mistakes: string[]; scenarios: string[]; example: string };

/** Расширенные пояснения для самых востребованных API (дополняют автоматическую документацию). Ключ — id записи. */
export const EXTRAS: Record<string, Extra> = {
  "class/Instance/FindFirstChild": {
    when: "Когда нужно проверить, есть ли у объекта дочерний элемент с таким именем, и отсутствие — нормальная ситуация (необязательные части, дубликаты, оборудование игрока).",
    diff: "FindFirstChild возвращает результат сразу (объект или nil) и не ждёт. WaitForChild приостанавливает поток, пока объект не появится. На сервере для статичных объектов чаще достаточно точки или FindFirstChild; на клиенте для реплицируемых объектов используют WaitForChild.",
    mistakes: ["Обращаться к результату без проверки: part.Name при nil — ошибка «attempt to index nil».", "Вызывать FindFirstChild на nil-объекте.", "Использовать recursive = true в каждом кадре — это дорого."],
    scenarios: ["Найти Humanoid в персонаже: character:FindFirstChildOfClass(\"Humanoid\") (по классу надёжнее).", "Проверить, лежит ли в Backpack инструмент по имени.", "Не создавать дубликат: if not folder:FindFirstChild(\"Coins\") then создать end."],
    example: 'local part = workspace:FindFirstChild("Part")\n\nif part then\n    print("Объект найден!")\nelse\n    warn("Объект не найден")\nend',
  },
  "class/Instance/WaitForChild": {
    when: "Когда объект обязательно появится, но неизвестно когда (клиент ждёт репликации GUI, персонажа, Remote-объектов).",
    diff: "В отличие от FindFirstChild, метод приостанавливает поток. Без timeout может ждать вечно и показать предупреждение «Infinite yield possible».",
    mistakes: ["Ждать необязательный объект без timeout.", "Ожидать, что метод вернёт nil сразу: он ждёт."],
    scenarios: ["local remote = ReplicatedStorage:WaitForChild(\"BuyItem\")", "local humanoid = character:WaitForChild(\"Humanoid\")"],
    example: 'local ReplicatedStorage = game:GetService("ReplicatedStorage")\nlocal remote = ReplicatedStorage:WaitForChild("BuyItem", 5)\nif not remote then\n    warn("BuyItem не найден за 5 секунд")\nend',
  },
  "class/Players/PlayerAdded": {
    when: "Для действий при входе игрока: создать leaderstats, загрузить данные, выдать предметы.",
    diff: "Это СОБЫТИЕ (подписка через Connect), а не метод. Игроки, которые зашли до подключения обработчика, не вызовут событие — дополнительно обработайте Players:GetPlayers().",
    mistakes: ["Подключиться слишком поздно и пропустить игроков.", "Выполнять тяжёлую работу без pcall и ожидания — задерживает вход.", "Использовать событие на клиенте для себя: для LocalPlayer оно не нужно."],
    scenarios: ["Создание leaderstats.", "Загрузка DataStore.", "Подписка на CharacterAdded каждого игрока."],
    example: 'local Players = game:GetService("Players")\n\nlocal function onPlayerAdded(player)\n    print(player.Name .. " joined")\nend\n\nPlayers.PlayerAdded:Connect(onPlayerAdded)\nfor _, player in Players:GetPlayers() do\n    task.spawn(onPlayerAdded, player)\nend',
  },
  "lib/task/wait": {
    when: "Для пауз в скриптах: интервалы в циклах, задержки между действиями.",
    diff: "task.wait возобновляется планировщиком Roblox автоматически (без throttling), а coroutine.yield приостанавливает поток до ручного resume. Устаревший wait() менее точен.",
    mistakes: ["Использовать wait() вместо task.wait().", "Цикл while true do без task.wait — зависание.", "Передавать отрицательное время."],
    scenarios: ["Таймер: for i = 10, 1, -1 do task.wait(1) end.", "Задержка респавна."],
    example: 'for i = 3, 1, -1 do\n    print(i)\n    task.wait(1)\nend\nprint("Go!")',
  },
  "class/TweenService/Create": {
    when: "Для плавного изменения свойств (позиция, прозрачность, размер, цвет) за заданное время.",
    mistakes: ["Создавать Tween каждый кадр.", "Анимировать свойство, которое не поддерживает интерполяцию.", "Не вызвать :Play() — Create только создаёт анимацию."],
    scenarios: ["Плавное открытие двери.", "Анимация элементов интерфейса.", "Появление и исчезновение объектов."],
    example: 'local TweenService = game:GetService("TweenService")\nlocal part = workspace.Part\nlocal info = TweenInfo.new(1, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)\nlocal tween = TweenService:Create(part, info, { Transparency = 1 })\ntween:Play()\ntween.Completed:Wait()',
  },
  "datatype/RBXScriptSignal/Connect": {
    when: "Чтобы выполнять функцию каждый раз, когда событие происходит.",
    diff: "Connect — подписка на постоянной основе; Once — один раз; Wait — приостанавливает поток до срабатывания и возвращает аргументы.",
    mistakes: ["Не отключать временные подключения (утечка).", "Подключать обработчик внутри обработчика того же события.", "Вызывать событие как функцию: part.Touched() — ошибка."],
    scenarios: ["Обработка Touched, PlayerAdded, Activated.", "Реакция на изменение свойства."],
    example: 'local part = workspace.Part\nlocal connection\nconnection = part.Touched:Connect(function(hit)\n    print("Touched by", hit.Name)\n    connection:Disconnect()\nend)',
  },
  "class/Instance/Destroy": {
    when: "Чтобы полностью удалить объект и всех его потомков и отключить связанные соединения.",
    mistakes: ["Использовать объект после Destroy.", "Забывать, что ссылки в таблицах продолжают удерживать память — присвойте nil."],
    scenarios: ["Удаление собранной монеты.", "Очистка UI при закрытии окна."],
    example: 'local coin = workspace.Coin\ncoin:Destroy()\ncoin = nil',
  },
  "class/Instance/Clone": {
    when: "Для создания копий шаблонов (пуль, монет, элементов списка).",
    mistakes: ["Забыть присвоить Parent — клон не появится в мире.", "Клонировать объект с Archivable = false (вернёт nil)."],
    scenarios: ["Спавн врагов из шаблона в ServerStorage.", "Генерация элементов GUI в списке."],
    example: 'local template = game:GetService("ServerStorage").Enemy\nlocal enemy = template:Clone()\nenemy.Parent = workspace',
  },
  "class/RemoteEvent/FireServer": {
    when: "Клиент сообщает серверу о намерении (покупка, атака, нажатие).",
    mistakes: ["Передавать результат вместо намерения.", "Слепо доверять данным на сервере.", "Вызывать на сервере — метод только для клиента."],
    scenarios: ["Запрос на покупку.", "Нажатие кнопки способности."],
    example: '-- LocalScript\nlocal remote = game.ReplicatedStorage:WaitForChild("BuyItem")\nremote:FireServer("Sword")',
  },
};
