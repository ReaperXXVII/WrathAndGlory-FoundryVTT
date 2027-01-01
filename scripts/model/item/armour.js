import WnGItemSheet from "../item"

export default class ArmourSheet extends WnGItemSheet {

    static type = "armour"

    //#region Sheet Configuration

    static DEFAULT_OPTIONS = {
        classes: [this.type],
        actions: {
            openUpgradeReference: this._onOpenUpgradeReference,
            removeUpgradeReference: this._onRemoveUpgradeReference
        }
    }

    static PARTS = {
        header: {
            scrollable: [""],
            template: "systems/wrath-and-glory/templates/item/item-header.hbs",
            classes: ["sheet-header"]
        },
        tabs: {
            scrollable: [""],
            template: "templates/generic/tab-navigation.hbs"
        },
        description: {
            scrollable: [""],
            template: "systems/wrath-and-glory/templates/item/item-description.hbs"
        },
        stats: {
            scrollable: [""],
            template: `systems/wrath-and-glory/templates/item/types/${this.type}.hbs`
        },
        effects: {
            scrollable: [""],
            template: "systems/wrath-and-glory/templates/item/item-effects.hbs"
        }
    }

    //#endregion


    //#region Sheet Context

    async _prepareContext(options)
    {
        let context = await super._prepareContext(options);

        context.canEditArmourUpgrades = this.document.isOwner;

        context.installedUpgradeItems =
            this.document.system.upgradeReferences.map(uuid => {

                let item = this.document.system.upgradeItems.find(
                    i => i.uuid === uuid
                );

                return {
                    name: item?.name ?? "Missing Upgrade",
                    uuid: uuid
                };
            });

        return context;
    }

    //#endregion


    //#region Drag and Drop

    async _onDropItem(data, ev)
    {
        let item = await Item.implementation.fromDropData(data);

        if (item?.type !== "armourUpgrade")
            return super._onDropItem(data, ev);

        if (!this.document.isOwner)
            return;

        if (game.items.get(item.id)?.uuid !== item.uuid)
        {
            ui.notifications.warn(
                "Import the Armour Upgrade into the world first."
            );
            return;
        }

        let references = this.document.system.upgradeReferences;

        if (references.includes(item.uuid))
            return;

        return this.document.update({
            "system.upgradeReferences": [...references, item.uuid]
        });
    }

    //#endregion


    //#region Upgrade Actions

    static async _onOpenUpgradeReference(ev, target)
    {
        let item = await fromUuid(target.dataset.upgradeUuid);

        if (item?.type === "armourUpgrade")
            item.sheet.render(true);
    }

    static async _onRemoveUpgradeReference(ev, target)
    {
        if (!this.document.isOwner)
            return;

        let uuid = target.dataset.upgradeUuid;

        return this.document.update({
            "system.upgradeReferences":
                this.document.system.upgradeReferences.filter(
                    reference => reference !== uuid
                )
        });
    }

    //#endregion
}