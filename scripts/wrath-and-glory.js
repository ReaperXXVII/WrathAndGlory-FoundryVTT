//#region Core System

import { initializeHandlebars } from "./common/handlebars.js";
import hooks from "./common/hooks.js";
import WNG from "./common/config.js";
import WNGUtility from "./common/utility.js";
import Migration from "./common/migration.js";
import settings from "./hooks/settings.js";
import loadEffects from "./loadEffects.js";

//#endregion


//#region Applications

import RuinGloryCounter from "./apps/counter.js";
import ItemTraits from "./apps/item-traits.js";
import { DataslatePageSheet } from "./apps/dataslate.js";
import WrathAndGloryActiveEffectConfig from "./apps/effect-config.js";

//#endregion


//#region Rolls and Tests

// Core Rolls and Dice
import { WNGTest, WrathDie, PoolDie } from "./common/tests/test.js";

// Combat Tests
import WeaponTest from "./common/tests/weapon-test.js";
import PowerTest from "./common/tests/power-test.js";
import DeterminationRoll from "./common/tests/determination.js";

// Character Tests
import CorruptionTest from "./common/tests/corruption-test.js";
import MutationTest from "./common/tests/mutation-test.js";
import ResolveTest from "./common/tests/resolve-test.js";
import StealthRoll from "./common/tests/stealth.js";

// Abilities
import AbilityUse from "./common/tests/ability-use.js";
import AbilityRoll from "./common/tests/ability-roll.js";

//#endregion


//#region Combat

import { WrathAndGloryCombat, WrathAndGloryCombatant } from "./common/combat.js";
import WrathAndGloryCombatTracker from "./apps/combat-tracker.js";
import { WrathAndGloryOptionalCombat } from "./common/combat-optional.js";

//#endregion


//#region Document Classes

import { WrathAndGloryActor } from "./document/actor.js";
import { WrathAndGloryItem } from "./document/item.js";
import WrathAndGloryEffect from "./document/effect.js";
import { WnGChatMessage } from "./document/message.js";

//#endregion


//#region Actor Models

import { AgentModel } from "./model/actor/agent.js";
import { ThreatModel } from "./model/actor/threat.js";
import { VehicleModel } from "./model/actor/vehicle.js";

//#endregion


//#region Item Models

// Armour
import { ArmourModel } from "./model/item/armour.js";
import { ArmourUpgradeModel } from "./model/item/armourUpgrade.js";

// Weapons and Ammunition
import { WeaponModel } from "./model/item/weapon.js";
import { WeaponUpgradeModel } from "./model/item/weaponUpgrade.js";
import { AmmoModel } from "./model/item/ammo.js";

// Equipment
import { GearModel } from "./model/item/gear.js";
import { AugmeticModel } from "./model/item/augmetic.js";

// Character Development
import { ArchetypeModel } from "./model/item/archetype.js";
import { AscensionModel } from "./model/item/ascension.js";
import { SpeciesModel } from "./model/item/species.js";
import { FactionModel } from "./model/item/faction.js";

// Abilities and Talents
import { AbilityModel } from "./model/item/ability.js";
import { TalentModel } from "./model/item/talent.js";
import { PsychicPowerModel } from "./model/item/psychicPower.js";

// Injuries and Mutations
import { MemorableInjuryModel } from "./model/item/memorableInjury.js";
import { TraumaticInjuryModel } from "./model/item/traumaticInjury.js";
import { MutationModel } from "./model/item/mutation.js";

// Keywords
import { KeywordModel } from "./model/item/keyword.js";

//#endregion


//#region Effect Models

import { WrathAndGloryActiveEffectModel } from "./model/effect/effect.js";

//#endregion


//#region Message Models

import { WrathAndGloryTestMessageModel } from "./model/message/test.js";
import { WrathAndGloryDamageMessageModel } from "./model/message/damage.js";
import { PostedItemMessageModel } from "./model/message/item.js";

//#endregion


//#region Actor Sheets

import { AgentSheet } from "./sheet/actor/agent.js";
import { ThreatSheet } from "./sheet/actor/threat.js";
import { VehicleSheet } from "./sheet/actor/vehicle.js";

//#endregion


//#region Item Sheets

// Armour
import ArmourSheet from "./sheet/item/types/armour.js";
import ArmourUpgradeSheet from "./sheet/item/types/armourUpgrade.js";

// Weapons and Ammunition
import WeaponSheet from "./sheet/item/types/weapon.js";
import WeaponUpgradeSheet from "./sheet/item/types/weaponUpgrade.js";
import AmmoSheet from "./sheet/item/types/ammo.js";

// Equipment
import GearSheet from "./sheet/item/types/gear.js";
import AugmeticSheet from "./sheet/item/types/augmetic.js";

// Character Development
import ArchetypeSheet from "./sheet/item/types/archetype.js";
import AscensionSheet from "./sheet/item/types/ascension.js";
import SpeciesSheet from "./sheet/item/types/species.js";
import FactionSheet from "./sheet/item/types/faction.js";

// Abilities and Talents
import AbilitySheet from "./sheet/item/types/ability.js";
import TalentSheet from "./sheet/item/types/talent.js";
import PsychicPowerSheet from "./sheet/item/types/power.js";

// Injuries and Mutations
import MemorableInjurySheet from "./sheet/item/types/memorableInjury.js";
import TraumaticInjurySheet from "./sheet/item/types/traumaticInjury.js";
import MutationSheet from "./sheet/item/types/mutation.js";

// Keywords
import KeywordSheet from "./sheet/item/types/keyword.js";

//#endregion

Hooks.once("init", () => {

  settings()
  CONFIG.Actor.documentClass = WrathAndGloryActor;
  CONFIG.Item.documentClass = WrathAndGloryItem;
  CONFIG.ActiveEffect.documentClass = WrathAndGloryEffect;
  CONFIG.ChatMessage.documentClass = WnGChatMessage;
  CONFIG.RollTable.documentClass = WarhammerRollTable

  const sheetConfig = foundry.applications.apps.DocumentSheetConfig
  sheetConfig.registerSheet(JournalEntryPage, "wrath-and-glory", DataslatePageSheet, { types : ["text"], makeDefault: false, label : "Data Slate" });

  CONFIG.ActiveEffect.dataModels["base"] = WrathAndGloryActiveEffectModel
  CONFIG.ChatMessage.dataModels["test"] = WrathAndGloryTestMessageModel;
  CONFIG.ChatMessage.dataModels["damage"] = WrathAndGloryDamageMessageModel;
  CONFIG.ChatMessage.dataModels["item"] = PostedItemMessageModel;

  sheetConfig.registerSheet(ActiveEffect, "system", WrathAndGloryActiveEffectConfig, {makeDefault : true});

  sheetConfig.registerSheet(CONFIG.Actor.documentClass,"wrath-and-glory", AgentSheet, { types: ["agent"], makeDefault: true });
  sheetConfig.registerSheet(CONFIG.Actor.documentClass,"wrath-and-glory", ThreatSheet, { types: ["threat"], makeDefault: true });
  sheetConfig.registerSheet(CONFIG.Actor.documentClass,"wrath-and-glory", VehicleSheet, { types: ["vehicle"], makeDefault: true });

  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", AbilitySheet, {types : ["ability"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", AmmoSheet, {types : ["ammo"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", ArchetypeSheet, {types : ["archetype"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", ArmourSheet, {types : ["armour"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", AscensionSheet, {types : ["ascension"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", AugmeticSheet, {types : ["augmentic"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", GearSheet, {types : ["gear"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", KeywordSheet, {types : ["keyword"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", MemorableInjurySheet, {types : ["memorableInjury"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", TraumaticInjurySheet, {types : ["traumaticInjury"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", MutationSheet, {types : ["mutation"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", SpeciesSheet, {types : ["species"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", TalentSheet, {types : ["talent"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", WeaponUpgradeSheet, {types : ["weaponUpgrade"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", ArmourUpgradeSheet, {types : ["armourUpgrade"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", WeaponSheet, {types : ["weapon"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", FactionSheet, {types : ["faction"], makeDefault : true});
  sheetConfig.registerSheet(CONFIG.Item.documentClass, "wrath-and-glory", PsychicPowerSheet, {types : ["psychicPower"], makeDefault : true});
  
  if (game.settings.get("wrath-and-glory", "initiativeRollOption"))
  {
    CONFIG.Combat.documentClass = WrathAndGloryOptionalCombat;
  }
  else 
  {
    CONFIG.Combat.documentClass = WrathAndGloryCombat;
    CONFIG.ui.combat = WrathAndGloryCombatTracker
    CONFIG.Combatant.documentClass = WrathAndGloryCombatant
  }

  CONFIG.Actor.dataModels["agent"] = AgentModel
  CONFIG.Actor.dataModels["threat"] = ThreatModel
  CONFIG.Actor.dataModels["vehicle"] = VehicleModel

  CONFIG.Item.dataModels["ability"] = AbilityModel
  CONFIG.Item.dataModels["ammo"] = AmmoModel
  CONFIG.Item.dataModels["armour"] = ArmourModel
  CONFIG.Item.dataModels["ascension"] = AscensionModel
  CONFIG.Item.dataModels["augmentic"] = AugmeticModel
  CONFIG.Item.dataModels["gear"] = GearModel
  CONFIG.Item.dataModels["keyword"] = KeywordModel
  CONFIG.Item.dataModels["memorableInjury"] = MemorableInjuryModel
  CONFIG.Item.dataModels["mutation"] = MutationModel
  CONFIG.Item.dataModels["psychicPower"] = PsychicPowerModel
  CONFIG.Item.dataModels["talent"] = TalentModel
  CONFIG.Item.dataModels["traumaticInjury"] = TraumaticInjuryModel
  CONFIG.Item.dataModels["weapon"] = WeaponModel
  CONFIG.Item.dataModels["weaponUpgrade"] = WeaponUpgradeModel
  CONFIG.Item.dataModels["armourUpgrade"] = ArmourUpgradeModel
  CONFIG.Item.dataModels["archetype"] = ArchetypeModel
  CONFIG.Item.dataModels["species"] = SpeciesModel
  CONFIG.Item.dataModels["faction"] = FactionModel


  game.wng = {
    rollClasses : {
      WNGTest,
      WeaponTest,
      PowerTest,
      CorruptionTest,
      MutationTest,
      ResolveTest,
      DeterminationRoll,
      StealthRoll,
      AbilityUse,
      AbilityRoll
    },
    dice : {
      WrathDie,
      PoolDie,
    },
    ItemTraits,
    RuinGloryCounter,
    utility : WNGUtility,
    migration : Migration
  };

  CONFIG.Dice.terms.w = WrathDie;
  CONFIG.Dice.terms.p = PoolDie;


  game.wng.config = WNG
  CONFIG.Combat.initiative = { formula: "(@attributes.initiative.total)dp", decimals: 0 };
  
  initializeHandlebars();

  CONFIG.fontDefinitions.Priori = {editor : true, fonts : []}
  CONFIG.defaultFontFamily = "Priori"
  CONFIG.canvasTextStyle._fontFamily = "Priori"

  warhammer.utility.registerPremiumModuleInitialization()

  CONFIG.queries.updateCombat = async (data) => {
    let combat = game.combats.get(data.combat);
    if (data.seize)
    {
      combat.seize(data.combatantId);
    }
    else 
    {
      combat.activate(data.combatantId);
    }
  }


});
Hooks.on("preCreateItem", (item, data) => {
    if (!data.img) {
        let img = "systems/wrath-and-glory/assets/icons/abilities/ability.webp";
        if (item.type == "armour")
            img = "systems/wrath-and-glory/assets/icons/gear/armour.webp";
        if (item.type == "gear")
            img = "systems/wrath-and-glory/assets/icons/gear/gear.webp";
        if (item.type == "weapon")
            img = "systems/wrath-and-glory/assets/icons/gear/weapon-ranged-bolt-pistol.webp";
        if (item.type == "ammo")
            img = "systems/wrath-and-glory/assets/icons/gear/ammo.webp";
        if (item.type == "augmentic")
            img = "systems/wrath-and-glory/assets/icons/gear/augmentic.webp";
        if (item.type == "weaponUpgrade")
            img = "systems/wrath-and-glory/assets/icons/gear/gear.webp";
          if (item.type == "armourUpgrade")
            img = "systems/wrath-and-glory/assets/icons/gear/armour.webp";
        if (item.type == "psychicPower")
            img = "systems/wrath-and-glory/assets/icons/abilities/ability-ruin.webp";
        if (item.type == "spell")
            img = "systems/wrath-and-glory/assets/icons/abilities/ability-ruin.webp";
        if (item.type == "mutation")
            img = "systems/wrath-and-glory/assets/icons/abilities/fangs.webp";
        if (item.type == "keyword")
            img = "systems/wrath-and-glory/assets/icons/factions/other/heraldry.webp";
        if (item.type == "traumaticInjury" || item.type == "memorableInjury")
            img = "systems/wrath-and-glory/assets/icons/abilities/ability-annihilation.webp";
        item.updateSource({ "img": img });
    }
  });

hooks()
loadEffects();