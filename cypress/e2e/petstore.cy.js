describe('Pruebas de API PetStore', () => {
  
  it('Debe completar el ciclo de vida de una mascota: Crear, Buscar, Actualizar y Filtrar', () => {

    cy.fixture('petData').then((data) => {
      
      //Añadir una mascota
      cy.request({
        method: 'POST',
        url: 'https://petstore.swagger.io/v2/pet',
        body: {
          id: data.id,
          name: data.name,
          status: data.status,
          photoUrls: data.photoUrls, 
          tags: []
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.name).to.eq(data.name);

        //Consultar la mascota ingresada por ID
        cy.request('GET', `https://petstore.swagger.io/v2/pet/${data.id}`).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.body.id).to.eq(data.id);
          // Validación de integridad: Verificamos que las fotos existan
          expect(res.body.photoUrls[0]).to.eq(data.photoUrls[0]);

          //Actualizar nombre y estatus a "sold" 
          cy.request('PUT', 'https://petstore.swagger.io/v2/pet', {
            id: data.id,
            name: data.updatedName,
            status: data.updatedStatus,
            photoUrls: data.photoUrls,
            tags: []
          }).then((putRes) => {
            expect(putRes.status).to.eq(200);
            expect(putRes.body.status).to.eq(data.updatedStatus);

            //Consultar por estatus GET
            cy.request('GET', 'https://petstore.swagger.io/v2/pet/findByStatus?status=sold').then((statusRes) => {
              expect(statusRes.status).to.eq(200);
              // Buscamos ID en la lista de vendidos
              const pet = statusRes.body.find(p => p.id === data.id);
              expect(pet, 'La mascota debe existir en el filtro de vendidos').to.exist;
              expect(pet.name).to.eq(data.updatedName);
            });
          });
        });
      });
    });
  });
});