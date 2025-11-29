import { useDispatch, useStore } from 'react-redux';

// Response type constants (simplified for example)
const Response = {
  ResponseUserFull: 1,
  ResponseHeroLevelUpdate: 2,
  ResponseHeroMoneyUpdate: 3,
  ResponseHeroCharacterUpdate: 4,
  ResponseHeroInventoryUpdate: 5,
  ResponseHeroEquipmentUseUpdate: 6,
  ResponseHeroClassWeaponSkillUpdate: 7,
  ResponseBattleStart: 8,
  ResponseBattlePairCurrent: 9,
  ResponseBattleHeroUpdate: 10,
  ResponseBattleTurnActionResult: 11,
  ResponseChatMessageText: 12,
  ResponseChatMessageOnline: 13,
  ResponseChatMessageOffline: 14,
  ResponseChatOnlineList: 15,
  ResponseChatHeroList: 16,
  ResponseChatMessagePersonalText: 17,
  ResponseHeroInfo: 18,
  ResponseError: 19,
  ResponseGroupAdd: 20,
  ResponseGroupHeroUpdate: 21,
  ResponseGroupHeroRemove: 22,
  ResponseGroupInvite: 23,
  ResponseBattleRequests: 24,
  ResponseBattleRequestAdd: 25,
  ResponseBattleRequestUpdate: 26,
  ResponseBattleRequestRemove: 27,
  ResponseBattleRequestPvpJoin: 28,
  ResponseBattleRequestCancel: 29,
  ResponseBattleEnd: 30,
  ResponseBattlePairUpdate: 31,
  ResponseBattlePairEnemyTime: 32,
  ResponseBattleTurnResultSpell: 33,
  ResponseHeroBattleResultAdd: 34,
  ResponseHeroBattleResultRemove: 35,
  ResponseHeroBattleDead: 36,
  ResponseHeroLocationUpdate: 37,
  ResponseDungeonRooms: 38,
  ResponseDungeonRoomModelUpdate: 39,
  ResponseDungeonLootReceive: 40,
  ResponseHeroBattleResultUpdate: 41,
  ResponseDungeonOpenChestFail: 42,
  ResponseHeroActiveSlots: 43,
  ResponseHeroQuestsUpdate: 44,
  ResponseHeroEffectsUpdate: 45,
  ResponseChatEquipmentUp: 46,
  ResponseChatEquipmentChange: 47,
  ResponseHeroCharacterInfos: 48,
  ResponseUseItemResult: 49,
  ResponseHeroNameExists: 50,
  ResponseHeroDriverUpdate: 51,
  ResponseDriverHeroRemoved: 52,
  ResponseDriverInviteCreated: 53,
  ResponseTakeApartResult: 54,
  ResponseBuyerListItems: 55,
  ResponseBuyerItemPrice: 56,
  ResponseGeneratedName: 57,
};

/**
 * Central command dispatcher for real-time game events.
 * 
 * This manager handles all incoming server responses and dispatches appropriate
 * Redux actions. It's a state machine that processes different response types
 * and transforms data before updating the store. Handles complex scenarios like:
 * - Battle state management
 * - Group/party coordination
 * - Inventory and equipment updates
 * - Chat message routing
 * - Location and dungeon navigation
 * 
 * The command function acts as a router, switching on response type and
 * delegating to specialized transformation functions.
 */
export const useManagerGame = () => {
  const dispatch = useDispatch();
  const store = useStore();

  const command = (data, other) => {
    switch (data.$type) {
      case Response.ResponseUserFull:
        (() => {
          dispatch(setAllUserMain(data.user_main));
          dispatch(
            setAllUserData(
              data.heroes.find((e) => e.id === data.user_main.u_info.hero_id),
            ),
          );
          dispatch(setAllUserMainHeroes(data.heroes));
        })();
        break;

      case Response.ResponseHeroLevelUpdate:
        (() => {
          let userData = store.getState().allUserData.data;
          const { result, toChat } = Changer.lvlExp(data, userData, other);
          dispatch(setAllUserLevel(result));

          if (other) {
            dispatch(sendToChat(toChat));
          }

          // Level up modal trigger
          if (userData.level.level < result.level) {
            const msg = Changer.toChat({
              text: `%${userData.characterInfo.name}&${data.id}* RAISED${userData.characterInfo.gender === 1 ? '' : 'а'} LEVEL_UP ${result.level}!`,
            });
            dispatch(sendToChat(msg));
            dispatch(setLevelUpModal(msg));
            dispatch(setBaseModal(true));
            dispatch(
              setBaseModalData({
                zIndex: 9,
                numData: 6,
                styles: 'mini',
                maxWidth: '300px',
              }),
            );
          }
        })();
        break;

      case Response.ResponseHeroMoneyUpdate:
        (() => {
          let userData = store.getState().allUserData.data;
          const { result, toChat } = Changer.toMoney(data, userData, other);
          dispatch(setAllUserMoney(result));
          if (other) {
            dispatch(sendToChat(toChat));
          }
        })();
        break;

      case Response.ResponseHeroCharacterUpdate:
        (async () => {
          let userData = store.getState().allUserData.data;
          const { result } = Changer.toCharacters(data, userData);
          await dispatch(setAllUserChar(result));
        })();
        break;

      case Response.ResponseHeroInventoryUpdate:
        (() => {
          let userData = store.getState().allUserData.data;
          const { result } = Changer.toInventoryUpdate(data, userData, other);
          dispatch(setAllUserInvent(result));
        })();
        break;

      case Response.ResponseHeroEquipmentUseUpdate:
        (() => {
          let userData = store.getState().allUserData.data;
          const { result } = Changer.toBodyUpdate(data, userData, other);
          dispatch(setAllUserBody(result));
        })();
        break;

      case Response.ResponseHeroClassWeaponSkillUpdate:
        (() => {
          let userData = store.getState().allUserData.data;
          const { result, toChat } = Changer.toSkillUpdate(
            data,
            userData,
            other,
          );
          dispatch(setAllUserSkills(result));
          if (other) {
            dispatch(sendToChat(toChat));
          }
        })();
        break;

      case Response.ResponseBattleStart:
        (async () => {
          let userMain = store.getState().allUserData.user_main;
          if (data.combat.id === userMain.userInfo.combatId) {
            dispatch(setActionProcess([]));
            dispatch(setLoading(true));
            dispatch(setBaseModal(false));
            dispatch(setBaseModalData({}));
            dispatch(setBattleStatus(2));
            dispatch(setActionNum(2));
            dispatch(setBattleData(data));
            dispatch(sendToChatClear([{ text: 'THE_FIGHT_BEGINS !' }]));
          }
        })();
        break;

      case Response.ResponseBattlePairCurrent:
        (async () => {
          let statePairCurrent = store.getState().battleCurrent.pairCurrent;
          
          await dispatch(
            setPairCurrent({
              ...statePairCurrent.pairCurrent,
              ...data,
            }),
          );

          // Battle turn state machine
          if (data.characterId) {
            if (data.turn_compl && data.enemy_turn_compl) {
              dispatch(
                setAction({
                  num: 4,
                  data: data,
                }),
              );
            }
            if (data.turn_compl && !data.enemy_turn_compl) {
              dispatch(
                setAction({
                  num: 3,
                  data: data,
                }),
              );
            }
            if (!data.turn_compl) {
              dispatch(
                setAction({
                  num: 1,
                  data: {},
                }),
              );
            }
          } else {
            dispatch(
              setAction({
                num: 2,
                data: {},
              }),
            );
          }
        })();
        break;

      case Response.ResponseBattleHeroUpdate:
        (async () => {
          let battleStart = store.getState().battle.data;
          const { toChat } = JSON.parse(
            JSON.stringify(Changer.toBattleChat(data, await battleStart)),
          );
          const { result } = Changer.toBattleListHp(data, await battleStart);
          
          if (data.party_id === 1) {
            await dispatch(setBattleParty1(result));
          } else {
            await dispatch(setBattleParty2(result));
          }
          dispatch(sendToChat(toChat));
        })();
        break;

      case Response.ResponseBattleTurnActionResult:
        (async () => {
          let processData = await store.getState().battle.processData;
          let battleStart = store.getState().battle.data;
          const { toChat } = JSON.parse(
            JSON.stringify(Changer.toBattleChat(data, await battleStart)),
          );
          const { fromData } = await Changer.toBattleResultsList(
            await data,
            await processData,
          );

          dispatch(sendToChat(toChat));
          
          let userMain = store.getState().allUserData.user_main;
          await dispatch(setActionProcess(fromData));
          
          // Apply effects to non-player characters
          if (userMain.userInfo.characterId !== data.attackerId) {
            await dispatch(
              setEffects({ effects: data.effects, characterId: data.attackerId }),
            );
          }
        })();
        break;

      case Response.ResponseHeroBattleResultAdd:
        (async () => {
          let BattleResults = store.getState().allUserData.data.battle_results;
          let userMain = store.getState().allUserData.user_main;
          
          await dispatch(
            setAllUserBattleResults([
              ...(await BattleResults),
              data.battle_result,
            ]),
          );
          
          if (userMain.userInfo.combatId === '') {
            await dispatch(setBattleResult(data));
            setTimeout(async () => {
              await dispatch(setBattleStatus(3));
            }, 300);
            await dispatch(setBaseModal(true));
            await dispatch(
              setBaseModalData({
                zIndex: 9,
                numData: 4,
                styles: 'mini',
                maxWidth: '300px',
              }),
            );
          }
          
          // Handle respawn for dungeon battles
          if (
            !data.battle_result.is_win &&
            data.battle_result.battle_type === 6
          ) {
            dispatch(setRespawnModal(data.battle_result.characterId));
          }
          
          dispatch(setHeroReconData({}));
          dispatch(setHeroReconCounter(0));
          dispatch(setEffects([]));
        })();
        break;

      case Response.ResponseChatMessageText:
        (async () => {
          const result = Changer.toChat(data);
          dispatch(sendToChat(result));
        })();
        break;

      case Response.ResponseChatMessageOnline:
        (async () => {
          let onlineList = store.getState().chatData.onlineList;
          const checkOnlineList = onlineList.find(
            (e) => e.userId === data.character.userId,
          );
          if (checkOnlineList === undefined)
            dispatch(sendToChatOnlineList([...onlineList, data.character]));
        })();
        break;

      case Response.ResponseChatMessageOffline:
        (async () => {
          let onlineList = store.getState().chatData.onlineList;
          const delCharacter = onlineList.filter((e) => e.userId !== data.userId);
          dispatch(sendToChatOnlineList(delHero));
        })();
        break;

      case Response.ResponseChatMessagePersonalText:
        (async () => {
          let userData = store.getState().allUserData.data;
          const result = Changer.toChat(data);
          const isUserCharacterReceiver = data.receivers.some(
            (receiver) => receiver.characterId === userData.id,
          );

          if (userData.id === data.character.characterId || isUserCharacterReceiver) {
            dispatch(sendToChat(result));
            dispatch(sendToPrivateChat(result));
          }
        })();
        break;

      case Response.ResponseGroupAdd:
        (() => {
          let userMain = store.getState().allUserData.user_main;
          const { toChat } = Changer.toChatGroup(data, userMain, 'GroupAdd');
          dispatch(sendToChat(toChat));
          dispatch(addGroup(data.group));
        })();
        break;

      case Response.ResponseGroupHeroUpdate:
        (() => {
          let groups = store.getState().groups;
          let userMain = store.getState().allUserData.data;
          const { toChat } = Changer.toChatGroup(
            data,
            userMain,
            'GroupHeroUpdate',
            groups,
          );
          const newData = groups.heroGroup.group_heroes.map((oldHero) => {
            if (oldCharacter.characterId === data.characterId) {
              if (oldCharacter.targetPlaceId !== data.targetPlaceId) {
                dispatch(
                  sendToChat({
                    text: `Your group leader started moving to location ${data.targetPlaceId}. You will be moved there once they arrive.`,
                  }),
                );
              }
              return Object.assign({}, oldCharacter, data);
            } else {
              return oldCharacter;
            }
          });
          dispatch(updateHeroes(newData));
          dispatch(sendToChat({ text: toChat.text }));
        })();
        break;

      case Response.ResponseHeroLocationUpdate:
        (async () => {
          let onlineList = store.getState().allUserData.data.h_location;
          const newHLocation = { ...onlineList, ...data.h_location };
          dispatch(setAllUserHeroLocation(newHLocation));

          if (onlineList.placeId !== data.h_location.placeId) {
            dispatch(setOpenMap(false));
          }
        })();
        break;

      case Response.ResponseDungeonRooms:
        (async () => {
          dispatch(setDungeonLevel(data.level));
          dispatch(setDungeonRooms(data.rooms));
        })();
        break;

      case Response.ResponseDungeonRoomModelUpdate:
        (async () => {
          dispatch(setCurrentRoom(data.dungeon_room));
          dispatch(setLoot(data.loot));
          dispatch(setRoomUpdate(data.dungeon_room));
        })();
        break;

      default:
        break;
    }
  };

  return [command];
};

// Placeholder action creators (would be imported from Redux slices)
const setAllUserMain = () => {};
const setAllUserData = () => {};
const setAllUserMainHeroes = () => {};
const setAllUserLevel = () => {};
const setAllUserMoney = () => {};
const setAllUserChar = () => {};
const setAllUserInvent = () => {};
const setAllUserBody = () => {};
const setAllUserSkills = () => {};
const setAllUserBattleResults = () => {};
const setAllUserHeroLocation = () => {};
const setBattleStatus = () => {};
const setBattleData = () => {};
const setBattleResult = () => {};
const setBattleParty1 = () => {};
const setBattleParty2 = () => {};
const setAction = () => {};
const setActionNum = () => {};
const setActionProcess = () => {};
const setPairCurrent = () => {};
const setEffects = () => {};
const setLoading = () => {};
const setBaseModal = () => {};
const setBaseModalData = () => {};
const setLevelUpModal = () => {};
const setRespawnModal = () => {};
const sendToChat = () => {};
const sendToChatClear = () => {};
const sendToChatOnlineList = () => {};
const sendToPrivateChat = () => {};
const addGroup = () => {};
const updateHeroes = () => {};
const setOpenMap = () => {};
const setDungeonLevel = () => {};
const setDungeonRooms = () => {};
const setCurrentRoom = () => {};
const setLoot = () => {};
const setRoomUpdate = () => {};
const setHeroReconData = () => {};
const setHeroReconCounter = () => {};

// Import Changer from managerGameChanger
import { Changer } from './managerGameChanger';

