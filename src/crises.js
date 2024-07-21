// Intended to get list of crises it gets an input country
// Look for API
export let loaded = false;

export async function getCrisis(country) {
    let link = 'https://api.reliefweb.int/v1/reports?appname=apidoc&filter[field]=country&filter[value]=<' + country + '>';
    //console.log(link);
    try {
        const response = await fetch(link);
        const json = await response.json();
        const data = await json.data;
        const done = await findCrisis(data);
        if(done) {
            console.log(crisisList);
            //console.log(idList);
        }
    } catch (error) {
        console.error('Error:', error);
    }
    return ({status: loaded,
            list: crisisList});
}

let idList = [];
let crisisList = [];

export async function findCrisis(data) {
    let unique = false;
    for(let entry of data) {
        const link = entry.href;
        try{
            const response = await fetch(link);
            const json = await response.json();
            const data = await json.data;
            //console.log(data);
            if(data.at(0)?.fields?.disaster_type) {
                if(!idList.includes(data.at(0).id)) {
                    idList.push(data.at(0).id);
                    unique = true;
                }
                else {
                    break;
                }
                
                for(let disaster of data.at(0)?.fields?.disaster_type) {
                    //console.log(disaster.name);
                    crisisList.push(disaster.name);
                }
            }
        }
        catch (error) {
            console.error('Error:', error);
        }
    }
    if(unique == false) {
        console.log("unique", unique);
        loaded = true;
    }
    return true;
}
