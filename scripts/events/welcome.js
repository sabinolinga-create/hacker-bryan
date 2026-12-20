const { getTime, drive } = global.utils;
if (!global.temp.welcomeEvent)
	global.temp.welcomeEvent = {};

module.exports = {
	config: {
		name: "welcome",
		version: "1.7",
		author: "NTKhang",
		category: "events"
	},

	langs: {
		vi: {
			session1: "sáng",
			session2: "trưa",
			session3: "chiều",
			session4: "tối",
			welcomeMessage: "Cảm ơn bạn đã mời tôi vào nhóm!\nPrefix bot: %1\nĐể xem danh sách lệnh hãy nhập: %1help",
			multiple1: "bạn",
			multiple2: "các bạn",
			defaultWelcomeMessage: `╔══❖•° ⸸ 𝔚𝔈𝔏ℭ𝔒𝔐𝔈 ⸸ °•❖══╗\n\n⛧ 𝔓𝔯𝔢́𝔭𝔞𝔯𝔢-𝔱𝔬𝔦, {userName}…\n⛧ 𝔗𝔲 𝔳𝔦𝔢𝔫𝔰 𝔡'𝔢𝔫𝔱𝔯𝔢𝔯 𝔡𝔞𝔫𝔰 𝔩𝔢 𝔯𝔬𝔶𝔞𝔲𝔪𝔢 𝔡𝔢 :\n   » {boxName} «\n\n☠︎ 𝔗𝔲 𝔢𝔰 𝔩𝔢 {multiple}ᵉ 𝔪𝔢𝔪𝔟𝔯𝔢 𝔞̀ 𝔯𝔢𝔧𝔬𝔦𝔫𝔡𝔯𝔢 𝔩𝔢𝔰 𝔱𝔢́𝔫𝔢̀𝔟𝔯𝔢𝔰.\n\n╚══❖•° ☠︎ ḾŐŃŚTÉŰŔ ☠︎ °•❖══╝`
		},
		en: {
			session1: "morning",
			session2: "noon",
			session3: "afternoon",
			session4: "evening",
			welcomeMessage: "Thank you for inviting me to the group!\nBot prefix: %1\nTo view the list of commands, please enter: %1help",
			multiple1: "you",
			multiple2: "you guys",
			defaultWelcomeMessage: `╔══❖•° ⸸ 𝔚𝔈𝔏ℭ𝔒𝔐𝔈 ⸸ °•❖══╗\n\n⛧ 𝔓𝔯𝔢́𝔭𝔞𝔯𝔢-𝔱𝔬𝔦, {userName}…\n⛧ 𝔗𝔲 𝔳𝔦𝔢𝔫𝔰 𝔡'𝔢𝔫𝔱𝔯𝔢𝔯 𝔡𝔞𝔫𝔰 𝔩𝔢 𝔯𝔬𝔶𝔞𝔲𝔪𝔢 𝔡𝔢 :\n   » {boxName} «\n\n☠︎ 𝔗𝔲 𝔢𝔰 𝔩𝔢 {multiple}ᵉ 𝔪𝔢𝔪𝔟𝔯𝔢 𝔞̀ 𝔯𝔢𝔧𝔬𝔦𝔫𝔡𝔯𝔢 𝔩𝔢𝔰 𝔱𝔢́𝔫𝔢̀𝔟𝔯𝔢𝔰.\n\n╚══❖•° ☠︎ ḾŐŃŚTÉŰŔ ☠︎ °•❖══╝`
		}
	},

	onStart: async ({ threadsData, message, event, api, getLang }) => {
		if (event.logMessageType == "log:subscribe")
			return async function () {
				const hours = getTime("HH");
				const { threadID } = event;
				const { nickNameBot } = global.GoatBot.config;
				const prefix = global.utils.getPrefix(threadID);
				const dataAddedParticipants = event.logMessageData.addedParticipants;
				// if new member is bot
				if (dataAddedParticipants.some((item) => item.userFbId == api.getCurrentUserID())) {
					if (nickNameBot)
						if (typeof api.nickname === "function") api.nickname(nickNameBot, threadID, api.getCurrentUserID()).catch(() => {});
					return message.send(getLang("welcomeMessage", prefix));
				}
				// if new member:
				if (!global.temp.welcomeEvent[threadID])
					global.temp.welcomeEvent[threadID] = {
						joinTimeout: null,
						dataAddedParticipants: []
					};

				// push new member to array
				global.temp.welcomeEvent[threadID].dataAddedParticipants.push(...dataAddedParticipants);
				// if timeout is set, clear it
				clearTimeout(global.temp.welcomeEvent[threadID].joinTimeout);

				// set new timeout
				global.temp.welcomeEvent[threadID].joinTimeout = setTimeout(async function () {
					const threadData = await threadsData.get(threadID);
					if (threadData.settings.sendWelcomeMessage == false)
						return;
					const dataAddedParticipants = global.temp.welcomeEvent[threadID].dataAddedParticipants;
					const dataBanned = threadData.data.banned_ban || [];
					const threadName = threadData.threadName;
					const userName = [],
						mentions = [];
					let multiple = false;

					if (dataAddedParticipants.length > 1)
						multiple = true;

					for (const user of dataAddedParticipants) {
						if (dataBanned.some((item) => item.id == user.userFbId))
							continue;
						userName.push(user.fullName);
						mentions.push({
							tag: user.fullName,
							id: user.userFbId
						});
					}
					// {userName}:   name of new member
					// {multiple}:
					// {boxName}:    name of group
					// {threadName}: name of group
					// {session}:    session of day
					if (userName.length == 0) return;
					let { welcomeMessage = getLang("defaultWelcomeMessage") } =
						threadData.data;
					const form = {
						mentions: welcomeMessage.match(/\{userNameTag\}/g) ? mentions : null
					};
					welcomeMessage = welcomeMessage
						.replace(/\{userName\}|\{userNameTag\}/g, userName.join(", "))
						.replace(/\{boxName\}|\{threadName\}/g, threadName)
						.replace(
							/\{multiple\}/g,
							multiple ? getLang("multiple2") : getLang("multiple1")
						)
						.replace(
							/\{session\}/g,
							hours <= 10
								? getLang("session1")
								: hours <= 12
									? getLang("session2")
									: hours <= 18
										? getLang("session3")
										: getLang("session4")
						);

					form.body = welcomeMessage;

					if (threadData.data.welcomeAttachment) {
						const files = threadData.data.welcomeAttachment;
						const attachments = files.reduce((acc, file) => {
							acc.push(drive.getFile(file, "stream"));
							return acc;
						}, []);
						form.attachment = (await Promise.allSettled(attachments))
							.filter(({ status }) => status == "fulfilled")
							.map(({ value }) => value);
					}
					message.send(form);
					delete global.temp.welcomeEvent[threadID];
				}, 1500);
			};
	}
};
