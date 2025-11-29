/**
 * Data transformation utilities for game state updates.
 * 
 * These functions transform incoming server responses into Redux-compatible
 * state updates, handling complex nested data structures and maintaining
 * referential integrity where needed.
 */

export const Changer = {
  /**
   * Transforms level/experience updates, calculating level changes
   * and generating chat notifications.
   */
  lvlExp: (data, userData, other) => {
    let level = {
      ...userData.level,
      glory: data.level.glory,
      exp: data.level.exp,
      level: data.level.level,
      free_points: data.level.free_points,
    };

    const toChat = other
      ? getFormatText(
          other,
          other.cheat === 'add_experience' ? 'PLUS_EXPERIENCE' : 'PLUS_LEVEL',
          other.val,
        )
      : '';

    return other
      ? { result: level, toChat: { ...toChat, type: data.$type } }
      : { result: level };
  },

  /**
   * Transforms currency updates (money/ether).
   */
  toMoney: (data, userData, other) => {
    let current_money = {
      ...userData['money']['current_money'],
      1: data['money']['current_money'][1],
      2: data['money']['current_money'][2],
    };

    const toChat = other
      ? getFormatText(
          other,
          other.cheat === 'add_money' ? 'PLUS_DINARS' : 'PLUS_ETHEREUM',
          other.val,
        )
      : '';

    return other
      ? {
          result: { ...userData['money'], current_money },
          toChat: { ...toChat, type: data.$type },
        }
      : { result: { ...userData['money'], current_money } };
  },

  /**
   * Updates character list, merging new character data with existing.
   */
  toCharacters: (data, userData) => {
    const newList = userData['char']['characters'].map((o) => {
      let toR = o;
      data.characters.forEach((i) => {
        if (o.char === i.char) {
          toR = i;
        }
      });
      return toR;
    });

    return {
      result: {
        $type: 11,
        characters: newList,
        id: userData['char']['id'],
      },
    };
  },

  /**
   * Updates inventory, removing and adding equipment items.
   */
  toInventoryUpdate: (data, userData) => {
    let re = userData['invent']['invent_equipments'].filter(
      (elem, idx) => elem.id !== data.equip_rmv[0],
    );

    let invent_equipments = re ? re : [];
    data.equip_upd.forEach((i) => {
      let check_duble = invent_equipments.find((el) => {
        return i.id === el.id;
      });
      if (!check_duble) invent_equipments.push(i);
    });

    return { result: { invent_equipments } };
  },

  /**
   * Updates equipped items on character body, handling both equipment
   * and operational/active slots.
   */
  toBodyUpdate: (data, userData) => {
    let newList;
    let equipments;
    let toResult;

    if (data.equip_upd.length > 0 || data.equip_rmv.length > 0) {
      newList = userData['body']['equipments'].map((o) => {
        let toR = o;
        if (data.equip_rmv.length === 0) {
          data.equip_upd.forEach((i) => {
            if (o.slot === i.slot) {
              toR = i;
            }
          });
        } else {
          data.equip_rmv.forEach((i) => {
            if (o.slot === i) {
              toR = '';
            }
          });
        }
        return toR;
      });
      equipments = newList ? newList : [];

      let toEquipments = [...data.equip_upd, ...equipments].filter(
        (o) => o !== '',
      );

      toResult = { ...userData['body'], equipments: toEquipments };
    } else if (data.oper_slots.length > 0) {
      newList = userData['body']['oper_slots'].map((o) => {
        let toR = o;
        data.oper_slots.forEach((i) => {
          if (o.slot === i.slot) {
            if (i.model) {
              toR = i;
            } else {
              toR = { slot: o.slot };
            }
          }
        });
        return toR;
      });
      equipments = newList ? newList : [];
      toResult = { ...userData['body'], oper_slots: equipments };
    }
    
    if (data.active_slots.length > 0) {
      newList = userData['body']['active_slots'].map((o) => {
        let toR = o;
        data.active_slots.forEach((i) => {
          if (o.slot === i.slot) {
            if (i.model) {
              toR = i;
            } else {
              toR = { slot: o.slot };
            }
          }
        });
        return toR;
      });
      equipments = newList ? newList : [];
      toResult = { ...userData['body'], active_slots: equipments };
    }

    return { result: toResult };
  },

  /**
   * Updates skill points for weapon classes.
   */
  toSkillUpdate: (data, userData, other) => {
    const newList = userData['skills']['points'].map((o) => {
      let toR = o;
      data.skills.forEach((i) => {
        if (o.class === i.class) {
          toR = i;
        }
      });
      return toR;
    });

    const newData = dataReplace(userData['skills'], {
      points: () => newList,
    });

    const toChat = other ? getFormatText(other, 'ADDED', other.val) : '';

    return other
      ? { result: newData, toChat: { ...toChat, type: data.$type } }
      : { result: newData };
  },

  /**
   * Transforms battle chat messages with hero name formatting.
   */
  toBattleChat: (data, battleStart) => {
    const toChat = getFormatTextBattle(data, battleStart);
    return { toChat: { ...toChat, type: data.$type } };
  },

  /**
   * Formats chat messages with hero mentions.
   */
  toChat: (data) => {
    const toChat = getFormatTextChat(data);
    return toChat;
  },

  /**
   * Updates battle party HP values.
   */
  toBattleListHp: (data, old) => {
    const nameParty = data.party_id === 1 ? 'party1' : 'party2';
    let toOldParty = old[nameParty].map((i) => {
      if (i.characterId === data.characterId) {
        return { ...i, hp: data.hp };
      } else return i;
    });

    return { result: toOldParty };
  },

  /**
   * Accumulates battle turn results for animation/display.
   */
  toBattleResultsList: async (data, processData) => {
    let bb = await processData;
    let bc = await data;
    let fromP = [...bb, bc];
    return { fromData: fromP };
  },
};

// Placeholder helper functions (would be imported from helpers)
const getFormatText = () => ({});
const getFormatTextBattle = () => ({});
const getFormatTextChat = () => ({});
const dataReplace = (obj, replacers) => obj;

