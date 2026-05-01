package com.kodnest.app.entities;

public class UserDao {
  int userid;
  String username;
  String email;
  String role;
  
  public UserDao() {
	  
  }

  public UserDao(int userid, String username, String email, String role) {
	super();
	this.userid = userid;
	this.username = username;
	this.email = email;
	this.role = role;
  }
  
  
}
