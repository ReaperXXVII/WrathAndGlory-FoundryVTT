/**
 * Abstract class that interfaces with the Item class
 */

let fields = foundry.data.fields;

export class BaseItemModel extends BaseWarhammerItemModel 
{
    static defineSchema() 
    {
        return {};
    }

    get isMobAbility()
    {
        if (this.parent.actor?.system.mob)
        {
            return this.parent.actor.system.mob.isMobAbility(this.parent);
        }
    }

    get isActiveMobAbility()
    {
        return !this.isMobAbility || this.parent.actor.system.mob.isActiveMobAbility(this.parent);
    }

    get requiredMob()
    {
        return this.isMobAbility && this.parent.actor.system.mob.abilities.list.find(i => i.id == this.parent.id)?.requiredMob;
    }

    shouldTransferEffect(effect)
    {
        return super.shouldTransferEffect(effect) && this.isActiveMobAbility;
    }
    
    static migrateData(data)
    {
        data = super.migrateData(data);

        if (data.traits instanceof Array)
        {
            data.traits = {list : data.traits};
        }

        if (!data.test && foundry.utils.hasProperty(data, "dn") && foundry.utils.hasProperty(data, "type") && foundry.utils.hasProperty(data, "specification"))
        {
            data.test = {
                dn : data.dn,
                type : data.type,
                specification : data.specification
            }
        }

        if (foundry.utils.getProperty(data, "system.type") == "corruption")
        {
            foundry.utils.setProperty(data, "system.specification", "corruption")
        }

        let validDamage = (obj) => {
            if (!obj || typeof obj !== "object") return false;

            return (
                "base" in obj ||
                "bonus" in obj ||
                "proficiency" in obj
            );
        };

        if (data.damage)
        {
            if (!validDamage(data.damage.ap) && data.ap) {
                data.damage.ap = data.ap;
                delete data.ap;
            }

            if (!validDamage(data.damage.ed) && data.ed) {
                data.damage.ed = data.ed;
                delete data.ed;
            }

            if (!data.damage.other && data.other) {
                data.damage.other = data.other;
                delete data.other;
            }

            if (!data.damage.otherDamage && data.otherDamage) {
                data.damage.otherDamage = data.otherDamage;
                delete data.otherDamage;
            }

            if (typeof data.damage.ed?.dice == "number" && data.damage.ed?.dice != 0)
            {
                data.damage.ed.dice = "1d6"
            }

            if (typeof data.damage.ap?.dice == "number" && data.damage.ap?.dice != 0)
            {
                data.damage.ap.dice = "1d6"
            }
        }
        return data;
    }
}


export function Attributes() {
    return new fields.SchemaField({
        strength: new fields.NumberField({ min: 0, nullable: true }),
        toughness: new fields.NumberField({ min: 0, nullable: true }),
        agility: new fields.NumberField({ min: 0, nullable: true }),
        initiative: new fields.NumberField({ min: 0, nullable: true }),
        willpower: new fields.NumberField({ min: 0, nullable: true }),
        intellect: new fields.NumberField({ min: 0, nullable: true }),
        fellowship: new fields.NumberField({ min: 0, nullable: true })
    })
}

export function Skills() {
    return new fields.SchemaField({
        athletics: new fields.NumberField({ min: 0, nullable: true }),
        awareness: new fields.NumberField({ min: 0, nullable: true }),
        ballisticSkill: new fields.NumberField({ min: 0, nullable: true }),
        cunning: new fields.NumberField({ min: 0, nullable: true }),
        deception: new fields.NumberField({ min: 0, nullable: true }),
        insight: new fields.NumberField({ min: 0, nullable: true }),
        intimidation: new fields.NumberField({ min: 0, nullable: true }),
        investigation: new fields.NumberField({ min: 0, nullable: true }),
        leadership: new fields.NumberField({ min: 0, nullable: true }),
        medicae: new fields.NumberField({ min: 0, nullable: true }),
        persuasion: new fields.NumberField({ min: 0, nullable: true }),
        pilot: new fields.NumberField({ min: 0, nullable: true }),
        psychicMastery: new fields.NumberField({ min: 0, nullable: true }),
        scholar: new fields.NumberField({ min: 0, nullable: true }),
        stealth: new fields.NumberField({ min: 0, nullable: true }),
        survival: new fields.NumberField({ min: 0, nullable: true }),
        tech: new fields.NumberField({ min: 0, nullable: true }),
        weaponSkill: new fields.NumberField({ min: 0, nullable: true })
    });
}