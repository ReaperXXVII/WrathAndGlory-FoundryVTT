import { DamageModel } from "./components/damage";
import { EquippedItemModel } from "./components/equipped";
import { TraitsModel } from "./components/traits";

let fields = foundry.data.fields;

export class WeaponModel extends EquippedItemModel
{
    static LOCALIZATION_PREFIXES = ["WH.Models.weapon", "WH.Components.physical"];

    static defineSchema() 
    {
        let schema = super.defineSchema();
        schema.attack = new fields.SchemaField({
            base : new fields.NumberField({}),
            bonus : new fields.NumberField({}),
            rank : new fields.StringField({initial : "none"}),
        })

        schema.ed = new fields.ObjectField({deprecated : true})
        schema.ap = new fields.ObjectField({deprecated : true})
        schema.otherDamage = new fields.ObjectField({deprecated : true})

        schema.damage = new fields.EmbeddedDataField(DamageModel);
        schema.category = new fields.StringField({initial : "melee"});
        schema.encumbrance = new fields.NumberField({
                    initial: 0,
                    min: 0
                });
                schema.flex = new fields.NumberField({
                    initial: 0,
                    min: 0
                });
                schema.grip = new fields.NumberField({
                    initial: 1,
                    min: 0,
                    max: 2,
                    integer: true,
                    nullable: false
                });
                schema.range = new fields.SchemaField({
            short: new fields.NumberField({initial: 0, min: 0}),
            medium: new fields.NumberField({initial: 0, min: 0}),
            long: new fields.NumberField({initial: 0, min: 0}),
            melee: new fields.NumberField({initial: 1, min: 0})
        });

        schema.thrown = new fields.SchemaField({
            base: new fields.NumberField({
                initial: null,
                min: 0,
                nullable: true
            }),

            bonus: new fields.NumberField({
                initial: 1,
                min: 0.25,
                nullable: false
            })
        });
        schema.ammo = new fields.EmbeddedDataField(DocumentReferenceModel);
        schema.salvo = new fields.NumberField({})
        schema.needsReload = new fields.BooleanField();
        schema.traits = new fields.EmbeddedDataField(TraitsModel);
        schema.upgrades = new fields.ArrayField(new fields.ObjectField());
        schema.combi = new fields.EmbeddedDataField(DocumentReferenceModel);
        schema.twinned = new fields.BooleanField();
        return schema;
    }

    //#region Weapon Trait Values

    get heavy() {
        return Number(this.traits.has("heavy")?.rating) || 0;
    }

    get bulk() {
        return Number(this.traits.has("bulk")?.rating) || 0;
    }

    get cumbersome() {
        return Number(this.traits.has("cumbersome")?.rating) || 0;
    }

    get blast() {
        return Number(this.traits.has("blast")?.rating) || 0;
    }

    //#endregion

    get isMelee() {
        return this.category == "melee"
    }

    get isRanged() {
        return this.category == "ranged" || this.category == "launcher" || this.category == "grenade-missile"
    }

   get hasSalvo()
    {
        return this.category === "ranged"
            && Number(this.salvo) > 0;
    }

    //#region Throwing Distance

    get thrownBase()
    {
        return this.thrown.base
            ?? (this.category === "grenade-missile" ? 4 : 0);
    }

    get thrownMultiplier()
    {
        return Number(this.thrownBase)
            * Number(this.thrown.bonus ?? 1);
    }

    getThrownDistance(actor = this.parent?.actor)
    {
        if (this.thrownMultiplier === 0)
        {
            return 0;
        }

        const strength = actor?.system?.attributes?.strength?.total;

        if (strength == null || !Number.isFinite(Number(strength)))
        {
            return null;
        }

        return Number(strength) * this.thrownMultiplier;
    }

    get thrownTotal()
    {
        if (this.thrownMultiplier === 0)
        {
            return game.i18n.localize("THROWN.BASE_NONE");
        }

        const distance = this.getThrownDistance();

        if (distance === null)
        {
            return `${this.thrownMultiplier} \u00D7 ${game.i18n.localize("ATTRIBUTE.STRENGTH")}`;
        }

        return distance;
    }

    //#endregion

    get Range()
    {
        const format = value => Number(value) > 0
            ? Number(value)
            : "-";

        const ranges = [
            this.range.short,
            this.range.medium,
            this.range.long
        ].map(format).join(" / ");

        switch (this.category)
        {
            case "melee":

                return this.thrownMultiplier > 0
                    ? `${format(this.range.melee)} | ${this.thrownTotal}`
                    : format(this.range.melee);

            case "grenade-missile":

                return `${format(this.blast)} | ${this.thrownTotal}`;

            case "launcher":

                return `${format(this.blast)} | ${ranges}`;

            case "ranged":

                return `${format(this.salvo)} | ${ranges}`;

            default:

                return "-";
        }
    }

//#region Range Band Calculation

    getRangeBand(distance, actor = this.parent?.actor)
    {
        if (
            distance == null ||
            distance === "" ||
            !Number.isFinite(Number(distance)) ||
            Number(distance) <= 0
        )
        {
            return undefined;
        }

        distance = Number(distance);

        if (!this.isRanged)
        {
            return undefined;
        }

        // Thrown Weapons
        if (this.category === "grenade-missile")
        {
            const maximum = this.getThrownDistance(actor);

            return maximum !== null && distance <= maximum
                ? "thrown"
                : "";
        }

        // Ranged Weapons and Launchers
        for (const band of ["short", "medium", "long"])
        {
            const limit = Number(this.range[band] ?? 0);

            if (limit > 0 && distance <= limit)
            {
                return band;
            }
        }

        return "";
    }

    //#endregion

    get Category()
    {
        return game.i18n.localize(
            game.wng.config.weaponCategory[this.category]
            ?? this.category
        );
    }

    get upgradeItems() {
        return this.upgrades.map(i => new CONFIG.Item.documentClass(i))
    }


    async reload()
    {
        if (this.parent.isOwned)
        {
            let ammo = await this.ammo.document;
            if (ammo)
            {
                if (ammo.quantity == 0)
                {
                    ui.notifications.error("Out of ammo!");
                    throw Error("Out of ammo!");
                }
            }
            ChatMessage.create({content: `<p>Reloaded <strong>${this.parent.name}</strong>!</p>`, speaker: ChatMessage.getSpeaker({actor: this.parent.actor}), flavor: "Reloading"})
        }

        return this.parent.update({"system.needsReload" : false})
    }

    async promptReload()
    {
        if (this.needsReload)
        {
            if (await foundry.applications.api.Dialog.confirm({window: {title: this.parent.name}, content: "<p><strong>Not Loaded</strong>: Spend a Simple Action to load?</p>"}))
            {
                await this.reload();
                return true;
            }
            else 
            {
                return false;
            }
        }
    }

    computeBase()
    {
        super.computeBase();
        this.damage.enabled = true;
    }

    computeDerived()
    {
        this.applyUpgrades();
    }

    computeOwned()
    {
        if (this.isRanged && this.category == "launcher" && this.Ammo) {
            this.damage = this.Ammo.system.damage
        }
        if (this.isRanged && this.Ammo) {
            this.applyAmmo()
        }
    }

    applyUpgrades() {

        if (this.upgradesApplied)
            return
        else 
            this.upgradesApplied = true;

        this._applyEffects(this.upgradeItems.reduce((effects, upgrade) => {
            return effects.concat(Array.from(upgrade.effects))
        }, []))

        this.traits.add(this.upgradeItems.reduce((traits, upgrade) => {
            return traits.concat(upgrade.traits.list)
        }, []))
    }

    applyAmmo() {
        // Self-ammo items (grenades) don't add traits, they already have them
        if (this.Ammo.id != this.parent.id)
        {
            this._applyEffects(this.Ammo.effects)
            this.traits.add(this.Ammo.system.traits)
        }
    }

    getOtherEffects()
    {
        let other = super.getOtherEffects().concat(this.traits.effects);
        if (this.Ammo)
        {
            other = other.concat(this.Ammo.effects.contents);
        }
        for(let upg of this.upgrades)
        {
           other = other.concat(upg.effects.map(e => new ActiveEffect.implementation(e, {parent : this.parent})));
        }
        return other;
    }

    _addModelProperties()
    {
        if (this.parent.actor)
        {
            this.ammo.relative = this.parent.actor.items
            this.combi.relative = this.parent.actor.items
        }
    }

    _applyEffects(effects) {
        let overrides = {}
        // Organize non-disabled effects by their application priority
        const changes = effects.reduce((changes, e) => {
            if (e.disabled) return changes;
            return changes.concat(e.changes.map(c => {
                c = foundry.utils.duplicate(c);
                c.effect = e;
                c.priority = c.priority;
                return c;
            }));
        }, []);
        changes.sort((a, b) => a.priority - b.priority);

        // Apply all changes
        for (let change of changes) 
        {
            let key = change.key.replace("system.ed", "system.damage.ed").replace("system.ap", "system.damage.ap");

            if (foundry.utils.hasProperty(this.parent, key)) 
            {

                if (change.type == "add") 
                {
                    foundry.utils.setProperty(this.parent, key, foundry.utils.getProperty(this.parent, key) + Number(change.value))
                }
                else if (change.type == "override") 
                {
                    foundry.utils.setProperty(this.parent, key, change.value)
                }
                else if (change.type == "upgrade") 
                {
                    if (change.value > foundry.utils.getProperty(this.parent, key))
                    {
                        foundry.utils.setProperty(this.parent, key, change.value)
                    }
                }
            }
        }

    }


    get Ammo() {
        return this.ammo.document
    }


    static migrateData(data)
    {
        data = super.migrateData(data);
        if (typeof data.ammo == "string")
        {
            data.ammo = {id : data.ammo};
        }
        return data;
    }

    async toEmbed(config, options)
    {
        let html = `
        <h4>@UUID[${this.parent.uuid}]{${this.parent.name}}</h4>
        ${this.description}
        <p><strong>Value</strong>: ${this.value}</p>
        <p><strong>Rarity</strong>: ${this.Rarity}</p>
        <p><strong>Keywords</strong>: ${this.keywords.split(",").map(i => `<a class="keyword">${i.trim()}</a>`).join(", ")}</p>
        `;
    
        let div = document.createElement("div");
        div.style = config.style;
        div.innerHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(`<div style="${config.style || ""}">${html}</div>`, {relativeTo : this, async: true, secrets : options.secrets})
        return div;
    }

}