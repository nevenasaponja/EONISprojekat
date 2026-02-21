insert into Users(Ime, Prezime,Email, LozinkaHash, Uloga)
values (
'Nevena',
'Saponja',
 'nevenaadmin@gmail.com',
 'nevena123',
 'Admin'
);

SELECT *
FROM dbo.Users;

DELETE FROM dbo.Users
WHERE LOWER(Uloga) = 'admin';


SELECT Id, Email, Uloga, LozinkaHash
FROM dbo.Users
WHERE Email = 'admin@giftshop.local';


SELECT *
FROM Users
WHERE Email = 'admin@giftshop.local'; 
